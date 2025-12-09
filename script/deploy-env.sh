if [ $# -eq 0 ]; then
    echo "인자가 없습니다. 스크립트를 호출할 때 인자를 전달해주세요."
    exit 1
elif [ $1 = "core" ]; then
    echo "Core server environment variables will be deployed."
    for envfile in .env.development .env.staging .env.production; do
      if [ -f ./apps/core-server/$envfile ]; then
        scp -P 26022 ./apps/core-server/$envfile mars:~/hoit-backend/apps/core-server/
      fi
    done
    echo "Core server environment variables deployed."
elif [ $1 = "log" ]; then
    echo "Log server environment variables will be deployed."
    for envfile in .env.development .env.staging .env.production; do
      if [ -f ./apps/log-server/$envfile ]; then
        scp -P 26022 ./apps/log-server/$envfile mars:~/hoit-backend/apps/log-server/
      fi
    done
    echo "Log server environment variables deployed."
elif [ $1 = "push" ]; then
    echo "Push server environment variables will be deployed."
    for envfile in .env.development .env.staging .env.production; do
      if [ -f ./apps/push-server/$envfile ]; then
        scp -P 26022 ./apps/push-server/$envfile mars:~/hoit-backend/apps/push-server/
      fi
    done
    echo "Push server environment variables deployed."
elif [ $1 = "task" ]; then
    echo "Task server environment variables will be deployed."
    for envfile in .env.development .env.staging .env.production; do
      if [ -f ./apps/task-server/$envfile ]; then
        scp -P 26022 ./apps/task-server/$envfile mars:~/hoit-backend/apps/task-server/
      fi
    done
    echo "Task server environment variables deployed."
elif [ $1 = "gateway" ]; then
    echo "Gateway server environment variables will be deployed."
    for envfile in .env.development .env.staging .env.production; do
      if [ -f ./apps/gateway-server/$envfile ]; then
        scp -P 26022 ./apps/gateway-server/$envfile mars:~/hoit-backend/apps/gateway-server/
      fi
    done
    echo "Gateway server environment variables deployed."
elif [ $1 = "chat" ]; then
    echo "Chat server environment variables will be deployed."
    for envfile in .env.development .env.staging .env.production; do
      if [ -f ./apps/chat-server/$envfile ]; then
        scp -P 26022 ./apps/chat-server/$envfile mars:~/hoit-backend/apps/chat-server/
      fi
    done
    echo "Chat server environment variables deployed."
elif [ $1 = "all" ]; then
    echo "All servers environment variables will be deployed."
    for server in core-server log-server push-server task-server gateway-server chat-server; do
      for envfile in .env.development .env.staging .env.production; do
        if [ -f ./apps/$server/$envfile ]; then
          scp -P 26022 ./apps/$server/$envfile mars:~/hoit-backend/apps/$server/
        fi
      done
    done
    echo "All servers environment variables deployed."
    echo "Environment deployment is Done"
else
    echo "인자가 잘못되었습니다."
    exit 1
fi