import { commandLabel } from '../gesture/gestureClassifier';
import type { GestureCommand } from '../types/gestures';

interface CommandHintProps {
  command: GestureCommand;
}

export function CommandHint({ command }: CommandHintProps): JSX.Element {
  return (
    <div className="card">
      <h3 className="card-title">آخرین فرمان</h3>
      <p className="status">{command === 'NONE' ? 'در انتظار ژست...' : commandLabel(command)}</p>
    </div>
  );
}
