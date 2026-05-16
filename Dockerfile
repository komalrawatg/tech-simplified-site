FROM nginx:latest
COPY index.html /usr/share/nginx/html/
COPY style.css /usr/share/nginx/html/
COPY script.js /usr/share/nginx/html/
COPY komal.png /usr/share/nginx/html/
