# Usamos la imagen oficial de PHP con Apache
FROM php:8.2-apache

# Le instalamos las extensiones necesarias para que se conecte a MySQL
RUN docker-php-ext-install mysqli pdo pdo_mysql

# Habilitamos mod_rewrite de Apache (muy útil si usas URLs limpias en PHP)
RUN a2enmod rewrite