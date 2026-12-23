export interface EventData {
  id: string;
  title: string;
  description: string;
  detailedDescription?: string;
  icon?: string;
  type: 'ecological' | 'intervention' | 'transformation';
  scrollOffset: [number, number]; // [start, end] relative to section scroll
  relatedMetrics?: string[];
}
