import type { COPY_STATUS } from '@/consts/copy.consts';

export type CopyStatus = (typeof COPY_STATUS)[keyof typeof COPY_STATUS];
