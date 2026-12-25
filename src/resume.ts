import { site } from './site';

// 只填写希望公开的资料。可将 site.name 和 site.introduction 换成简历专用的文字。
export const profile = {
  name: site.name,
  summary: site.introduction,
  location: '',
  email: '',
};

interface Experience {
  period: string;
  organization: string;
  role: string;
  highlights?: string[];
}

// 按希望展示的顺序填写。去掉示例行开头的 // 即可编辑，复制一行可添加新经历。
export const education: Experience[] = [
  // { period: '入学年月 – 毕业年月', organization: '学校名称', role: '专业 · 学位', highlights: ['研究方向或毕业课题'] },
  { period: '09/2021 – 07/2025', organization: 'School of Computer Science, China University of Mining and Technology', role: 'Computer Science and Technology · Bachelor' },
];

export const work: Experience[] = [
  // { period: '入职年月 – 至今', organization: '公司名称', role: '部门 · 职位', highlights: ['负责的工作', '取得的成果'] },
];
