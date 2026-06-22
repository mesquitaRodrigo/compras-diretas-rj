#!/bin/bash

# ── Cores ────────────────────────────────────────────────────────────────────
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/backend"
FRONTEND_DIR="$SCRIPT_DIR/frontend"
PIDS=()

# ── Cleanup ao sair (Ctrl+C) ─────────────────────────────────────────────────
cleanup() {
  echo -e "\n${RED}Encerrando serviços...${NC}"
  for pid in "${PIDS[@]}"; do
    kill "$pid" 2>/dev/null
  done
  exit 0
}
trap cleanup SIGINT SIGTERM

# ── Verifica dependências ─────────────────────────────────────────────────────
if ! command -v node &>/dev/null; then
  echo -e "${RED}Erro: node não encontrado.${NC}"
  exit 1
fi

# ── Sobe o backend ────────────────────────────────────────────────────────────
echo -e "${BLUE}▶ Subindo backend (porta 3001)...${NC}"
cd "$BACKEND_DIR"
node index.js 2>&1 | sed "s/^/[backend] /" &
PIDS+=($!)

# Aguarda o backend responder
echo -n "  Aguardando API..."
for i in $(seq 1 15); do
  sleep 1
  if curl -s http://localhost:3001/health &>/dev/null; then
    echo -e " ${GREEN}OK${NC}"
    break
  fi
  echo -n "."
  if [ $i -eq 15 ]; then
    echo -e " ${RED}timeout${NC}"
    echo "Verifique os logs do backend acima."
    cleanup
  fi
done

# ── Sobe o frontend ───────────────────────────────────────────────────────────
echo -e "${BLUE}▶ Subindo frontend (porta 5173)...${NC}"
cd "$FRONTEND_DIR"
npm run dev 2>&1 | sed "s/^/[frontend] /" &
PIDS+=($!)

echo ""
echo -e "${GREEN}✔ Dashboard rodando!${NC}"
echo -e "  API:       http://localhost:3001"
echo -e "  Dashboard: http://localhost:5173"
echo ""
echo "  Pressione Ctrl+C para encerrar."
echo ""

# Mantém o script vivo
wait