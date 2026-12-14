FROM mcr.microsoft.com/devcontainers/javascript-node:20-bookworm

RUN apt-get update && export DEBIAN_FRONTEND=noninteractive \
    && apt-get install -y --no-install-recommends \
        build-essential \
        curl \
        wget \
        file \
        patchelf \
        xdg-utils \
        libssl-dev \
        pkg-config \
        libwebkit2gtk-4.1-dev \
        libxdo-dev \
        libayatana-appindicator3-dev \
        librsvg2-dev \
        libgtk-3-dev \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

USER vscode

RUN curl https://sh.rustup.rs -sSf | sh -s -- -y --default-toolchain stable \
    && /home/vscode/.cargo/bin/rustup component add clippy rustfmt

ENV PATH="/home/vscode/.cargo/bin:${PATH}"
