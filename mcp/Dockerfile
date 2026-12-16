FROM node:22.23.4-bookworm-slim

ARG GH_VERSION=2.105.0
ARG TARGETARCH

RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates curl tar git \
  && arch="${TARGETARCH:-$(dpkg --print-architecture)}" \
  && curl -fsSL -o /tmp/gh.tgz "https://github.com/cli/cli/releases/download/v${GH_VERSION}/gh_${GH_VERSION}_linux_${arch}.tar.gz" \
  && tar -xzf /tmp/gh.tgz -C /tmp \
  && mv /tmp/gh_${GH_VERSION}_linux_${arch}/bin/gh /usr/local/bin/gh \
  && chmod 755 /usr/local/bin/gh \
  && rm -rf /var/lib/apt/lists/* /tmp/gh.tgz /tmp/gh_${GH_VERSION}_linux_${arch}

WORKDIR /workspace
COPY . /workspace/mcp
CMD ["node", "mcp/src/server.js"]
