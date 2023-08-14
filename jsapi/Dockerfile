# Use an official Node.js runtime as the base image
FROM node:latest

# Set the working directory in the container
WORKDIR /usr/src/app

# Copy package.json and package-lock.json to the container
COPY app/package*.json ./

# Install dependencies
RUN npm install

# Copy the application code to the container
COPY app/index.js ./

# Specify the command to start the application
CMD ["node", "index.js"]