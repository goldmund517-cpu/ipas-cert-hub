import { CertId, CertLevel, Question } from '../../types';

import netzeroL1 from './netzero-l1.json';
import netzeroL2 from './netzero-l2.json';
import aiapL1 from './aiap-l1.json';
import aiapL2 from './aiap-l2.json';
import oiaL1 from './oia-l1.json';
import smartprodL1 from './smartprod-l1.json';
import smartprodL2 from './smartprod-l2.json';
import infosecL1 from './infosec-l1.json';
import infosecL2 from './infosec-l2.json';
import aiotL1 from './aiot-l1.json';

export const ALL_QUESTIONS: Question[] = [
  ...(netzeroL1 as Question[]),
  ...(netzeroL2 as Question[]),
  ...(aiapL1 as Question[]),
  ...(aiapL2 as Question[]),
  ...(oiaL1 as Question[]),
  ...(smartprodL1 as Question[]),
  ...(smartprodL2 as Question[]),
  ...(infosecL1 as Question[]),
  ...(infosecL2 as Question[]),
  ...(aiotL1 as Question[]),
];

export function getQuestionsByTrack(certId: CertId, level: CertLevel): Question[] {
  return ALL_QUESTIONS.filter((q) => q.certId === certId && q.level === level);
}

export function getTrackStats(certId: CertId, level: CertLevel) {
  const list = getQuestionsByTrack(certId, level);
  const officialCount = list.filter((q) => q.sourceType.startsWith('官方')).length;
  const communityCount = list.filter((q) => q.sourceType === '民間考情重點改寫').length;
  const simulatedCount = list.filter((q) => q.sourceType === 'AI依考綱模擬補強').length;
  return {
    total: list.length,
    officialCount,
    communityCount,
    simulatedCount,
  };
}
