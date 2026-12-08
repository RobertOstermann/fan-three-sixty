declare module "vite-env" {
  interface ENV {
    tanstackQueryDevtools: boolean;
    tanstackQueryPersist: boolean;
    tanstackRouterDevtools: boolean;
  }

  const viteEnv: ENV;
  export default viteEnv;
}
