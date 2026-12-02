# 🚀 CRM Real Estate UI

This is a ReactJS frontend project built with Node.js and Yarn. It supports multiple environments for building: `development`, `staging`, and `production`.

---

## 🛠️ Requirements

Make sure the following tools are installed on your machine:

### 📌 Node.js v22 Installation

**Using Node Version Manager (nvm):**

```bash
nvm install 22
nvm use 22
nvm alias default 22
```

> If you haven't installed `nvm`, follow the instructions: https://github.com/nvm-sh/nvm

### 📌 Yarn Installation

After installing Node.js:

```bash
npm install -g yarn
```

Check versions:

```bash
node -v  # Should be v22.x.x
yarn -v  # Should be 1.22.x or higher
```

---

## 📦 Local Development

1. Clone the repository and navigate into the project directory.
2. Install dependencies:

   ```bash
   yarn install
   ```

3. Start the development server:

   ```bash
   yarn start
   ```

---

## 🏗️ Build for Different Environments

This project supports separate builds for each environment:

- **Development build:**

  ```bash
  yarn run build:dev
  ```

- **Staging build:**

  ```bash
  yarn run build:staging
  ```

- **Production build:**

  ```bash
  yarn run build:prod
  ```

> The build output will be in the `build/` folder. You can serve it using any static file server like `serve`, Nginx, or Docker.

---

## 🐳 Docker Build & Run

### For Windows:

```bash
docker build -t crm-real-estate-ui:latest .
docker run -it --name crm-real-estate-ui -p 4201:80 crm-real-estate-ui
```

> If you're using Git Bash or facing TTY issues:

```bash
winpty docker run -it --name crm-real-estate-ui -p 4201:80 crm-real-estate-ui
```

### For Linux:

```bash
sudo docker build -t crm-real-estate-ui:latest .
sudo docker run -it --name crm-real-estate-ui -p 4201:80 crm-real-estate-ui
```

---

## 📁 Output

- Production, staging, and development builds will generate a static site in the `build/` folder.
- Use `npx serve -s build` to preview the production build locally.

---

## 💡 Notes

- You can configure environment variables using `.env` files (`.env.development`, `.env.staging`, `.env.production`).
- For advanced deployment, consider Nginx, Netlify, or Vercel.

---
