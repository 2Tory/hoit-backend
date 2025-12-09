if [ $# -eq 0 ]; then
    echo "인자가 없습니다. 스크립트를 호출할 때 인자를 전달해주세요."
    exit 1
ssh -t mars "rm -rf ~/hoit-backend/apps/packages"
scp -P 26022 -r ./package.json mars:~/hoit-backend/package.json
rsync -av --exclude='node_modules' ./packages/ mars:~/hoit-backend/packages/    
elif [ $1 = "core" ]; then
    echo "Core server will be deployed."
    ssh -t mars "rm -rf ~/hoit-backend/apps/core-server/dist"
    scp -P 26022 -r ./apps/core-server/dist mars:~/hoit-backend/apps/core-server/dist
    scp -P 26022 -r ./apps/core-server/package.json mars:~/hoit-backend/apps/core-server/package.json
    for envfile in .env.development .env.staging .env.production; do
      if [ -f ./apps/core-server/$envfile ]; then
        scp -P 26022 ./apps/core-server/$envfile mars:~/hoit-backend/apps/core-server/
      fi
    done
    echo "Core server deployed."
elif [ $1 = "log" ]; then
    echo "Log server will be deployed."
    ssh -t mars "rm -rf ~/hoit-backend/apps/log-server/dist"
    scp -P 26022 -r ./apps/log-server/dist mars:~/hoit-backend/apps/log-server/dist
    scp -P 26022 -r ./apps/log-server/package.json mars:~/hoit-backend/apps/log-server/package.json
    for envfile in .env.development .env.staging .env.production; do
      if [ -f ./apps/log-server/$envfile ]; then
        scp -P 26022 ./apps/log-server/$envfile mars:~/hoit-backend/apps/log-server/
      fi
    done
    echo "Log server deployed."
elif [ $1 = "push" ]; then
    echo "Push server will be deployed."
    ssh -t mars "rm -rf ~/hoit-backend/apps/push-server/dist"
    scp -P 26022 -r ./apps/push-server/dist mars:~/hoit-backend/apps/push-server/dist
    scp -P 26022 -r ./apps/push-server/package.json mars:~/hoit-backend/apps/push-server/package.json
    for envfile in .env.development .env.staging .env.production; do
      if [ -f ./apps/push-server/$envfile ]; then
        scp -P 26022 ./apps/push-server/$envfile mars:~/hoit-backend/apps/push-server/
      fi
    done
    echo "Push server deployed."
elif [ $1 = "task" ]; then
    echo "Task server will be deployed."
    ssh -t mars "rm -rf ~/hoit-backend/apps/task-server/dist"
    scp -P 26022 -r ./apps/task-server/dist mars:~/hoit-backend/apps/task-server/dist
    scp -P 26022 -r ./apps/task-server/package.json mars:~/hoit-backend/apps/task-server/package.json
    for envfile in .env.development .env.staging .env.production; do
      if [ -f ./apps/task-server/$envfile ]; then
        scp -P 26022 ./apps/task-server/$envfile mars:~/hoit-backend/apps/task-server/
      fi
    done
    echo "Task server deployed."
elif [ $1 = "gateway" ]; then
    echo "Gateway server will be deployed."
    ssh -t mars "rm -rf ~/hoit-backend/apps/gateway-server/dist"
    scp -P 26022 -r ./apps/gateway-server/dist mars:~/hoit-backend/apps/gateway-server/dist
    scp -P 26022 -r ./apps/gateway-server/package.json mars:~/hoit-backend/apps/gateway-server/package.json
    for envfile in .env.development .env.staging .env.production; do
      if [ -f ./apps/gateway-server/$envfile ]; then
        scp -P 26022 ./apps/gateway-server/$envfile mars:~/hoit-backend/apps/gateway-server/
      fi
    done
    echo "Gateway server deployed."
elif [ $1 = "chat" ]; then
    echo "Chat server will be deployed."
    ssh -t mars "rm -rf ~/hoit-backend/apps/chat-server/dist"
    scp -P 26022 -r ./apps/chat-server/dist mars:~/hoit-backend/apps/chat-server/dist
    scp -P 26022 -r ./apps/chat-server/package.json mars:~/hoit-backend/apps/chat-server/package.json
    for envfile in .env.development .env.staging .env.production; do
      if [ -f ./apps/chat-server/$envfile ]; then
        scp -P 26022 ./apps/chat-server/$envfile mars:~/hoit-backend/apps/chat-server/
      fi
    done
elif [ $1 = "all" ]; then
    echo "All servers will be deployed."
    ssh -t mars "rm -rf ~/hoit-backend/apps/core-server/dist ~/hoit-backend/apps/log-server/dist ~/hoit-backend/apps/push-server/dist ~/hoit-backend/apps/task-server/dist ~/hoit-backend/apps/gateway-server/dist ~/hoit-backend/apps/chat-server/dist"
    for server in core-server log-server push-server task-server gateway-server chat-server; do
      scp -P 26022 -r ./apps/$server/dist mars:~/hoit-backend/apps/$server/
      scp -P 26022 -r ./apps/$server/package.json mars:~/hoit-backend/apps/$server/package.json
      for envfile in .env.development .env.staging .env.production; do
        if [ -f ./apps/$server/$envfile ]; then
          scp -P 26022 ./apps/$server/$envfile mars:~/hoit-backend/apps/$server/
        fi
      done
    done
    echo "All servers deployed."
    echo "Deploy is Done"
else
    echo "인자가 잘못되었습니다."
    exit 1
fi