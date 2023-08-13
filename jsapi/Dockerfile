FROM node:latest

WORKDIR /home/ubuntu/xtance3block/cs_case_manager/jsapi

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 8080

CMD [ "node", "index.js" ]
