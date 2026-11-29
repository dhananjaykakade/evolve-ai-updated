export interface MCQQuestion {
  _id: string;
  questionText: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  marks: number;
}

export interface CodingQuestion {
  _id: string;
  title: string;
  description: string;
  difficulty: string;
  language: string;
  starterCode: string;
  testCases: { _id?: string; input: string; expectedOutput: string }[];
  marks: number;
}
