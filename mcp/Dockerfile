FROM node:22.23.4-bookworm-slim

ARG GH_VERSION=2.105.0
ARG DOCKER_CLI_VERSION=5:29.10.2-1~debian.12~bookworm
ARG COMPOSE_VERSION=5.8.1-1~debian.12~bookworm
ARG BUILDX_VERSION=0.39.1-1~debian.12~bookworm
ARG TARGETARCH

RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates curl tar git \
  && arch="${TARGETARCH:-$(dpkg --print-architecture)}" \
  && curl -fsSL -o /tmp/gh.tgz "https://github.com/cli/cli/releases/download/v${GH_VERSION}/gh_${GH_VERSION}_linux_${arch}.tar.gz" \
  && tar -xzf /tmp/gh.tgz -C /tmp \
  && mv /tmp/gh_${GH_VERSION}_linux_${arch}/bin/gh /usr/local/bin/gh \
  && chmod 755 /usr/local/bin/gh \
  && install -m 0755 -d /etc/apt/keyrings \
  && curl -fsSL -o /etc/apt/keyrings/docker.asc https://download.docker.com/linux/debian/gpg \
  && chmod a+r /etc/apt/keyrings/docker.asc \
  && printf 'deb [arch=%s signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/debian bookworm stable\n' "$arch" > /etc/apt/sources.list.d/docker.list \
  && apt-get update \
  && apt-get install -y --no-install-recommends \
    "docker-ce-cli=${DOCKER_CLI_VERSION}" \
    "docker-compose-plugin=${COMPOSE_VERSION}" \
    "docker-buildx-plugin=${BUILDX_VERSION}" \
  && rm -rf /var/lib/apt/lists/* /tmp/gh.tgz /tmp/gh_${GH_VERSION}_linux_${arch} \
  && mkdir -p /home/dwt/.config/gh \
  && chmod 0777 /home/dwt

# The container runs as the user who started it. That user has no account in the image,
# so gh and the Docker CLI keep their files in a home directory any user can write.
ENV HOME=/home/dwt

# The workspace is mounted. The image holds no copy of mcp/.
WORKDIR /workspace
CMD ["node", "mcp/src/server.js"]
