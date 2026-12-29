import React from 'react';

interface Task {
  id: string;
  title: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
}

interface TaskListProps {
  tasks: Task[];
}

const TaskList: React.FC<TaskListProps> = ({ tasks }) => {
  return (
    <div className="p-4 bg-white dark:bg-gray-700 rounded-lg">
      <h3 className="text-lg font-semibold mb-2 text-gray-800 dark:text-white">المهام</h3>
      <ul className="space-y-2">
        {tasks.map(task => (
          <li key={task.id} className="p-2 border rounded bg-gray-50 dark:bg-gray-600">
            <span className="font-medium">{task.title}</span>
            <span className={`ml-2 px-2 py-1 text-xs rounded ${
              task.status === 'completed' ? 'bg-green-100 text-green-800' :
              task.status === 'running' ? 'bg-yellow-100 text-yellow-800' :
              task.status === 'failed' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
            }`}>
              {task.status}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TaskList;