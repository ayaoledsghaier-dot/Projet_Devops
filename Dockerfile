FROM nginx:alpine
COPY index.html /usr/share/nginx/html/index.html
COPY style.css /usr/share/nginx/html/style.css
COPY eleves.js /usr/share/nginx/html/eleves.js
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]