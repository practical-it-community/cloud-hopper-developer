# Working candidate; resolve and pin the reviewed base digest before release.
FROM nginx:stable-alpine
COPY public/ /usr/share/nginx/html/
COPY default.conf /etc/nginx/conf.d/default.conf
EXPOSE 80

RUN chmod -R a+rX /usr/share/nginx/html
