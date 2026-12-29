![SSH GPU Monitor for DeepSeek Harness — 远程显卡与进程，尽在右侧栏](https://raw.githubusercontent.com/2212323/dsh-ssh-gpu-monitor/main/media/banner.png)

# DeepSeek Harness 远程显卡监控 · SSH GPU Monitor

[![npm](https://img.shields.io/npm/v/dsh-ssh-gpu-monitor?color=008578)](https://www.npmjs.com/package/dsh-ssh-gpu-monitor) [![Monthly downloads](https://img.shields.io/npm/dm/dsh-ssh-gpu-monitor)](https://www.npmjs.com/package/dsh-ssh-gpu-monitor) [![MIT](https://img.shields.io/badge/license-MIT-425575)](https://github.com/2212323/dsh-ssh-gpu-monitor/blob/main/LICENSE)

[快速开始](#快速开始) · [English](#english) · [更新记录 / Releases](https://github.com/2212323/dsh-ssh-gpu-monitor/releases) · [反馈 / Issues](https://github.com/2212323/dsh-ssh-gpu-monitor/issues)

**训练还在跑吗？哪张卡还有显存？** 在 DeepSeek Harness（DSH）对话旁打开原生右侧栏，通过 SSH 查看一台远程服务器上的多张 NVIDIA GPU。不需要 Better Sidebar。

Check GPU memory, utilization trends and running processes without leaving your DSH conversation. One SSH host, multiple NVIDIA GPUs, one native sidebar tab.

![两张 GPU 的利用率、显存与进程归属 / Two GPUs with simulated metrics](https://raw.githubusercontent.com/2212323/dsh-ssh-gpu-monitor/main/media/monitor.gif)

*插件组件离线渲染，使用模拟数据并加速播放。非真实服务器录屏。 / Accelerated offline component preview with synthetic data. [静态图 / Still image](https://raw.githubusercontent.com/2212323/dsh-ssh-gpu-monitor/main/media/sidebar.png)*

从 `1.1.2` 起支持 DSH `0.4.0-rc.1`，同时保留 `0.3` 系列支持。升级可能替换插件目录，请先确认能重新填写 SSH 连接信息。

## 怎么看面板

- **选卡前**：对比已用与总显存，再看最近 30 次利用率采样。瞬时利用率低不代表显卡无人使用。
- **训练中**：查看每张卡的温度、功耗和时钟，结合主机负载、磁盘占用排查异常。
- **核对任务**：按卡号查看进程、用户、PID、运行时长和显存。进程信息取决于远端权限。

## 快速开始

适用版本：DSH `^0.3.0-rc.1 || ^0.4.0-rc.1`、Node.js 20+。旧版 Better Sidebar 用户请参考 [1.0.6](https://github.com/2212323/dsh-ssh-gpu-monitor/releases/tag/v1.0.6)。远端 Linux 需要 `nvidia-smi`、`ps`、`uptime`、`free` 和 `df`。

> **连接前请注意**：表单密码以明文写入本机插件目录的 `.ssh-gpu-monitor.json`，并通过子进程参数传递。连接器会自动接受未知主机密钥。请只在受信任的个人环境使用低权限专用账号，不要使用生产密码或公开配置、原始日志和真实进程截图。

在运行 DSH 的机器执行（以下使用 `desktop` 配置）：

```sh
python -m pip install paramiko
dsh plugin --profile desktop add dsh-ssh-gpu-monitor
```

1. 确保 DSH 能找到安装了 Paramiko 的 Python 3.9+。必要时设置宿主的 `PYTHON` 环境变量。
2. 刷新页面，打开右侧栏 **＋ → GPU 监控**，填写地址、端口、用户名和密码，点击 **保存并连接**。
3. 每次成功采集后等待约 5 秒再刷新。失败时轮询暂停，检查网络和远端命令后点 **重试** 或 **编辑连接**。

## English

**SSH GPU Monitor** is a community plugin for the native right sidebar in DeepSeek Harness. Compare per-card VRAM, the last 30 utilization samples, temperature, power and clocks. Match a process to its GPU, owner, PID, elapsed time and memory use. Host load and disk usage provide context. Low utilization alone does not mean a GPU is free.

**Requirements:** DSH `^0.3.0-rc.1 || ^0.4.0-rc.1`, Node.js 20+, Python 3.9+ and Paramiko on the DSH host. The remote Linux host needs `nvidia-smi`, `ps`, `uptime`, `free` and `df`. No Better Sidebar dependency. Upgrading may replace the plugin directory; be ready to re-enter your SSH settings.

> **Before connecting:** The form stores the password in plaintext in `.ssh-gpu-monitor.json` in the plugin directory and passes it as a process argument. The connector accepts unknown SSH host keys. Use a dedicated low-privilege account in a trusted environment. Keep credentials, logs and unredacted screenshots private.

```sh
python -m pip install paramiko
dsh plugin --profile desktop add dsh-ssh-gpu-monitor
```

Refresh DSH, select **+ → GPU 监控** in the right sidebar, enter the host, port, username and password, then click **保存并连接** (Save and connect). The UI is in Chinese. Polling resumes five seconds after each successful sample and stops on error. Use **编辑连接** (Edit connection) or **重试** (Retry).

### Connector & development

For standalone connector use, copy `ssh/.env.example` to `ssh/.env` and set `SSH_HOST`, `SSH_PORT`, `SSH_USER` and `SSH_PASSWORD`. Keep it out of Git. `DSH_GPU_MONITOR_ROOT`, if set, must point to a directory containing `ssh/connect.py`, not just the configuration. The sidebar uses its own saved connection.

No build step is required. Run `node --check index.js`, `node --check client.js` and `npm pack --dry-run` before publishing. For bug reports include DSH and plugin versions, OS and sanitized reproduction steps only.

[MIT License](https://github.com/2212323/dsh-ssh-gpu-monitor/blob/main/LICENSE)
