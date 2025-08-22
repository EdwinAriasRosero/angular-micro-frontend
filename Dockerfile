# Dockerfile
FROM container-registry.oracle.com/database/express:21.3.0-xe

# Optional: set default environment variables
ENV ORACLE_PWD=oracle
ENV ORACLE_CHARACTERSET=AL32UTF8
