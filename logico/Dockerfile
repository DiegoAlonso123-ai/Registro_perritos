# Imagen oficial de SWI-Prolog
FROM swipl:stable

# Directorio de trabajo dentro del contenedor
WORKDIR /app

# Copiar los archivos de Prolog
COPY rbac.pl web.pl ./

# Puerto del servidor HTTP
EXPOSE 8000

# Iniciar el servidor de Prolog
CMD ["swipl", "web.pl"]