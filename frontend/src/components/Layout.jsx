import React, { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import toast, { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';
import { createStompClient } from '../services/websocket';

const Layout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user'));

  const clearNotifications = () => setNotifications([]);

  useEffect(() => {
    if (!token) return;

    const client = createStompClient((update) => {
      const isCreator = update.createdBy && update.createdBy.id == user.id;
      const isAssignee = update.assignedTo && update.assignedTo.id == user.id;
      const isAdmin = user.roles && user.roles.includes('ROLE_ADMIN');

      if (isCreator || isAssignee || isAdmin) {
        let title = "System Update";
        let message = `Complaint #${update.id} status: ${update.status}`;

        // Case 1: Just created
        if (update.status === 'PENDING' && !update.assignedTo) {
          if (isCreator) {
            title = "Registration Successful";
            message = `Your issue #${update.id} has been submitted.`;
          } else if (isAdmin) {
            title = "New Complaint";
            message = `New issue reported: ${update.title}`;
          }
        }
        // Case 2: Technician assigned
        else if (update.status === 'IN_PROGRESS' && update.assignedTo) {
          if (isCreator) {
            title = "Technician Assigned";
            message = `A technician is now working on: ${update.title}`;
          } else if (isAssignee) {
            title = "New Task Assigned";
            message = `You have been assigned to: ${update.title}`;
          } else if (isAdmin) {
            title = "Task Assigned";
            message = `${update.assignedTo.name} assigned to #${update.id}`;
          }
        }
        // Case 3: Resolved
        else if (update.status === 'RESOLVED') {
          if (isAdmin) {
            title = "Task Completed";
            message = `Resolved: ${update.title}`;
          } else {
            title = "Issue Resolved";
            message = `Resolution completed for: ${update.title}`;
          }
        }

        const newNotification = {
          id: Date.now(),
          title,
          message,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: update.status
        };
        
        setNotifications(prev => [newNotification, ...prev]);

        toast.success(
          <div className="flex flex-col gap-1">
            <span className="font-black text-indigo-400">New Notification</span>
            <span className="text-xs text-slate-300 font-bold">{update.title}</span>
          </div>,
          {
            duration: 4000,
            position: 'top-right',
            style: {
              borderRadius: '24px',
              background: '#0f172a',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.05)',
              padding: '16px'
            }
          }
        );
      }
    });

    client.activate();
    return () => client.deactivate();
  }, [token]);

  if (!token) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="min-h-screen bg-slate-50 font-['Plus_Jakarta_Sans']">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      
      <div className="flex flex-col lg:ml-72 transition-all duration-300">
        <Navbar 
          setIsSidebarOpen={setIsSidebarOpen} 
          notifications={notifications} 
          clearNotifications={clearNotifications}
        />
        
        <main className="p-4 md:p-8">
          <Outlet />
        </main>
      </div>

      <Toaster />

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-30 lg:hidden animate-in fade-in duration-300"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}
    </div>
  );
};

export default Layout;
