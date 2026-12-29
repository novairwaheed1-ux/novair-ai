import React from 'react';

interface AgentDashboardProps {
  onNewTask: () => void;
}

const AgentDashboard: React.FC<AgentDashboardProps> = ({ onNewTask }) => {
  return (
    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
      <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">المساعد الذكي</h2>
      <button 
        onClick={onNewTask}
        className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
      >
        مهمة جديدة
      </button>
    </div>
  );
};

export default AgentDashboard;