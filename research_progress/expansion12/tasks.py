"""Checkpoint file for the 12-country expansion.  python3 research_progress/expansion12/tasks.py <task-id> <state> [note]
States: pending, in_progress, completed, blocked."""
import datetime as dt
import json
import sys
from pathlib import Path

PATH = Path(__file__).with_name('tasks.json')
STATES = {'pending', 'in_progress', 'completed', 'blocked'}

if __name__ == '__main__':
    data = json.loads(PATH.read_text(encoding='utf-8'))
    if len(sys.argv) < 3:
        for task in data['tasks']:
            if task['state'] != 'pending':
                print(task['id'], task['state'], task.get('note', ''))
        sys.exit(0)
    task = next(row for row in data['tasks'] if row['id'] == sys.argv[1])
    assert sys.argv[2] in STATES, sys.argv[2]
    task.update(state=sys.argv[2], updated=dt.date.today().isoformat())
    if len(sys.argv) > 3:
        task['note'] = sys.argv[3]
    PATH.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
