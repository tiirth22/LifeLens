export interface IssueDetected {
  type: 'blurriness' | 'poor_lighting' | 'occlusion' | 'wrong_angle' | 'distance_issue' | 'hazard_risk' | 'missing_feature';
  explanation: string;
}

export interface CaptureStep {
  step_number: number;
  instruction: string;
  rationale: string;
  distance_hint: 'closer' | 'farther' | 'maintain_distance' | 'not_applicable';
  angle_hint: 'top_view' | 'side_view' | 'front_view' | '45_degree' | 'lower_angle' | 'higher_angle' | 'rotation_needed' | 'not_applicable';
  lighting_hint: 'turn_on_light' | 'face_toward_light' | 'avoid_backlight' | 'increase_exposure' | 'not_applicable';
  safety_advice?: string;
}

export interface VisionRefinementResponse {
  current_scene_analysis: {
    issues_detected: IssueDetected[];
    critical_missing_details: string[];
    confidence_penalty: number;
  };
  capture_instructions: {
    primary_goal: string;
    steps: CaptureStep[];
    estimated_shots_needed: number;
  };
  minimum_success_criteria: string[];
  if_unresolvable: {
    reason: string;
    fallback_action: string;
  };
  confidence_summary: {
    overall_confidence: number;
    notes: string;
  };
}
