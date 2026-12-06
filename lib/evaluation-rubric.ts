import 'server-only';
import questions from '@/data/questions.json';

const question = questions.find(item => item.id === 'react-m-01');
if (!question) throw new Error('Missing practice question react-m-01.');

export const practiceQuestion = { id: question.id, title: question.title };

export const rubric = {
  identity: 'key 用于同级列表在两次渲染之间匹配同一数据项或组件实例的身份。',
  insertion: '头插或中插改变后续索引，旧 key 对应的组件实例可能被复用给新的数据项。',
  reorder: '重排时索引跟着位置而非数据，局部状态、未受控输入内容等可能留在错误行。',
  alternative: '用数据自带的稳定 ID，同级唯一且同一项跨渲染不变。',
};