# Utiliser le serveur web Nginx
FROM nginx:alpine

# Copier les pages principales
COPY index.html register.html dashboard.html /usr/share/nginx/html/

# Copier les fichiers CSS
COPY css/ /usr/share/nginx/html/css/

# Copier les fichiers JavaScript
COPY js/ /usr/share/nginx/html/js/

# Copier les autres pages de l'application
COPY pages/ /usr/share/nginx/html/pages/

# Exposer le port HTTP
EXPOSE 80

# Demarrer le serveur Nginx
CMD ["nginx", "-g", "daemon off;"]