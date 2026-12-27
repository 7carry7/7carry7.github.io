export const site = {
  name: 'Chencd',
  viewsEndpoint: 'https://personalweb-views.personalweb-views.workers.dev/views',
  description: '我的项目、博客、思考。',
  introduction: '思考固然重要，但行动才是灵魂',
};

export const navigation = [
  { path: 'blog/', label: '博客' },
  { path: 'notes/', label: '想法' },
  { path: 'projects/', label: '项目' },
  { path: 'resume/', label: '个人介绍' },
];

export function sitePath(path = '') {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${path.replace(/^\/+/, '')}`;
}
