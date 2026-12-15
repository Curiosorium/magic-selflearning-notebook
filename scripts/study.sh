#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
python_bin="${PYTHON_BIN:-python3}"
if [[ -x .venv/bin/python ]]; then python_bin=.venv/bin/python; fi
if ! "$python_bin" -c 'import pypdf' 2>/dev/null; then
  python3 -m venv .venv
  python_bin=.venv/bin/python
  "$python_bin" -m pip install 'pypdf>=5,<7'
fi
if [[ ! -f web/dist/index.html ]] || [[ -n "$(find web/src web/package-lock.json web/index.html web/vite.config.ts -newer web/dist/index.html -print -quit)" ]]; then
  bash scripts/build_workbench.sh
fi
project="${1:-$HOME/MathNotebook/Study}"
mkdir -p "$project"
if [[ ! -f "$project/notebook.md" ]]; then
  if [[ -n "$(ls -A "$project")" ]]; then echo "请选择空目录或现有笔记项目"; exit 1; fi
  cp -R mathnb/samples/sample_b/. "$project/"
fi
read -rp '1 OpenAI / 2 DeepSeek / 3 自定义 HTTPS / 回车离线或沿用环境变量 > ' choice
case "$choice" in
  1) provider=OPENAI;;
  2) provider=DEEPSEEK;;
  3) provider=CUSTOM
     read -rp 'Base URL（不含 /chat/completions）> ' MATHNB_CUSTOM_BASE
     export MATHNB_CUSTOM_BASE;;
  "") provider="";;
  *) exit 1;;
esac
if [[ -n "$provider" ]]; then
  read -rp '模型 ID（OpenAI 可留空）> ' model
  if [[ -n "$model" ]]; then export "MATHNB_${provider}_MODEL=$model"; fi
  read -rsp 'API Key（隐藏输入）> ' key
  echo
  export "MATHNB_${provider}_KEY=$key"
  unset key
fi
echo "打开 http://127.0.0.1:2730"
exec env PYTHONPATH=mathnb:. "$python_bin" -m mathnb_web.server "$project" --no-compute
