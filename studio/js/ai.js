
(function (root) {
  'use strict';
  root.HindamAI = {
    enabled: false,
    endpoint: '',
    label: ['صورة جديدة بالذكاء الاصطناعي', 'New picture with AI'],
    
    async make(photo, ask) {
      if (!this.enabled || !this.endpoint) throw new Error('AI step is off');
      const body = new FormData(); body.append('photo', photo, 'product.png'); body.append('ask', JSON.stringify(ask));
      const r = await fetch(this.endpoint, { method: 'POST', body, credentials: 'include' });
      if (!r.ok) throw new Error(r.status === 402 ? 'limit' : 'failed');
      return r.blob();
    }
  };
})(typeof self !== 'undefined' ? self : globalThis);
