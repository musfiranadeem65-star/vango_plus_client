export interface Student {
  id: number;
  parentUserId: number;
  name: string;
  grade: string;
  section: string;
  status: string;
  schoolName?: string | null;
}
