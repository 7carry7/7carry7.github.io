import { site } from './site';

// 只填写希望公开的资料。可将 site.name 和 site.introduction 换成简历专用的文字。
export const profile = {
  // name: site.name,
  summary: "Hello everyone! I'm ChenCD, a second-year master's student at the School of Computer Science, Northwestern Polytechnical University. My research focuses on physiological signal processing, and I am committed to building intelligent agents for personal physiological states based on contactless sensing. I am currently exploring areas such as backend development and agent development, and I am looking for ongoing internships and summer internships in related fields. I welcome all connections—to discuss research, share thoughts on internships and job hunting, or exchange reflections and feelings about life.\nThe road ahead is long and arduous; I will search high and low.",
  location: "Xi'an, China",
  email: 'ChenCD2026@outlook.com',
};

interface Experience {
  period: string;
  organization: string;
  school: string;
  role: string;
  highlights?: string[];
}

// 按希望展示的顺序填写。去掉示例行开头的 // 即可编辑，复制一行可添加新经历。
export const education: Experience[] = [
  // { period: '入学年月 – 毕业年月', organization: '学校名称', role: '专业 · 学位', highlights: ['研究方向或毕业课题'] },
  { period: '09/2025 – 05/2028', organization: 'Northwestern Polytechnical University', school: 'School of Computer Science', role: 'Computer Technology · Master' },
  { period: '09/2021 – 07/2025', organization: 'China University of Mining and Technology', school: 'School of Computer Science', role: 'Computer Science and Technology · Bachelor' },
];

export const work: Experience[] = [
  // { period: '入职年月 – 至今', organization: '公司名称', role: '部门 · 职位', highlights: ['负责的工作', '取得的成果'] },
];
