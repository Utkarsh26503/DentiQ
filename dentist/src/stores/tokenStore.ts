import { defineStore } from 'pinia';

export const useTokenStore = defineStore('tokenStore', {
  state: () => ({
    token: null as string | null,
    userId: null as string | null,
  }),
  actions: {
    setToken(token: string) {
      this.token = token;
    },
    setUserId(userId: string) {
      this.userId = userId;
    },
  },
});
