if [ $# -eq 0 ]; then
    echo "인자가 없습니다. 스크립트를 호출할 때 인자를 전달해주세요."
    exit 1
elif [ $1 = "core" ]; then
    ssh -t mars "rm -rf ~/hoit-backend/apps/core-server"
    rsync -av --exclude='node_modules' ./apps/core-server/ mars:~/hoit-backend/apps/core-server/
# elif [ $1 = "log" ]; then
#     ssh -t mars "rm -rf ~/hoit-backend/apps/log-server"
#     rsync -av --exclude='node_modules' ./apps/log-server/ mars:~/hoit-backend/apps/log-server/
# elif [ $1 = "push" ]; then
#     ssh -t mars "rm -rf ~/hoit-backend/apps/push-server"
#     rsync -av --exclude='node_modules' ./apps/push-server/ mars:~/hoit-backend/apps/push-server/
elif [ $1 = "task" ]; then
    ssh -t mars "rm -rf ~/hoit-backend/apps/task-server"
    rsync -av --exclude='node_modules' ./apps/task-server/ mars:~/hoit-backend/apps/task-server/
elif [ $1 = "gateway" ]; then
    ssh -t mars "rm -rf ~/hoit-backend/apps/gateway-server"
    rsync -av --exclude='node_modules' ./apps/gateway-server/ mars:~/hoit-backend/apps/gateway-server/
elif [ $1 = "chat" ]; then
    ssh -t mars "rm -rf ~/hoit-backend/apps/chat-server"
    rsync -av --exclude='node_modules' ./apps/chat-server/ mars:~/hoit-backend/apps/chat-server/    
elif [ $1 = "all" ]; then
    ssh -t mars "rm -rf ~/hoit-backend/*"
    rsync -av --exclude='node_modules' ./ mars:~/hoit-backend/
else
    echo "인자가 잘못되었습니다."
    exit 1
fi