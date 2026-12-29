import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { apply, inject } from '../index.js';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const manifest = JSON.parse(read('../package.json'));

function lifecycle() {
  const disposers = [];
  return {
    effect: start => { disposers.push(start()); },
    dispose: () => disposers.reverse().forEach(stop => stop()),
  };
}

test('DSH native sidebar: guide, body and title share the implementation id', () => {
  let plugin;
  const load = ({id, factory}) => {
    assert.equal(id, manifest.name);
    plugin = factory(name => {
      assert.equal(name, 'react');
      return {createElement: (type, props, ...children) => ({type, props, children})};
    });
  };
  runInNewContext(read('../client.js'), {window: {__ModuleLoader__: {load}}});
  const ctx = lifecycle();
  const cells = new Map();
  let tab;
  plugin.apply({...ctx,
    sidebarRightTabs: {register(def) { tab = def; return () => { tab = null; }; }},
    slots: {
      inject: (name, setup) => setup(),
      register({name, key}, component) {
        assert.equal(key, manifest.name);
        cells.set(name, component);
        return () => cells.delete(name);
      },
    },
  });
  assert.equal(tab.id, manifest.name);
  assert.equal(tab.kind, 'dsh-gpu-monitor');
  assert.equal(tab.guide[0].title(), 'GPU 监控');
  assert.equal(cells.get('sidebar.right.pane.tab.title')(), tab.title());
  assert.equal(cells.get('sidebar.right.pane.tab')({}).type, 'div');
  ctx.dispose();
  assert.equal(cells.size, 0);
  assert.equal(tab, null);
});

test('DSH webServer: authenticated routes, password-free config and cleanup', async () => {
  const ctx = lifecycle();
  const routes = new Map();
  assert.deepEqual(inject, ['webServer']);
  apply({...ctx, get(name) {
    assert.equal(name, 'webServer');
    return {register(route) {
      assert.equal(route.kind, 'exact');
      assert.equal(route.auth ?? 'required', 'required');
      routes.set(route.path, route);
      return () => routes.delete(route.path);
    }};
  }});
  assert.equal(typeof routes.get('/api/dsh-gpu-monitor').resource, 'function');
  const res = {setHeader() {}, end(text) { this.body = JSON.parse(text); }};
  await routes.get('/api/dsh-gpu-monitor/config').handler({method: 'GET'}, res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(Object.keys(res.body).sort(), ['configured', 'host', 'ok', 'port', 'user']);
  ctx.dispose();
  assert.equal(routes.size, 0);
});
