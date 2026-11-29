FROM nginx:alpine
COPY eleves.html /usr/share/nginx/html/eleves.html
COPY style.css /usr/share/nginx/html/style.css
COPY eleves.js /usr/share/nginx/html/eleves.js
EXPOSE 80