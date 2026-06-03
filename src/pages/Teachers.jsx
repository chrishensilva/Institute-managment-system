/**
 * Teachers.jsx
 * 
 * Teacher management page with data table, add/edit/delete functionality.
 * Teachers can be assigned to specific classes via the Students page.
 */

import React, { useState, useEffect, useCallback } from 'react';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';

const emptyForm = {
  name: '',
  contact_info: '',
  class: '',
};

export default function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const loadTeachers = useCallback(async () => {
    try {
      const res = await window.api.teachers.getAll();
      if (res.success) setTeachers(res.data);
    } catch (err) {
      console.error('Error loading teachers:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTeachers();
  }, [loadTeachers]);

  function handleAdd() {
    setEditingTeacher(null);
    setForm({ ...emptyForm });
    setModalOpen(true);
  }

  function handleEdit(teacher) {
    setEditingTeacher(teacher);
    setForm({
      name: teacher.name || '',
      contact_info: teacher.contact_info || '',
      class: teacher.class || '',
    });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      if (editingTeacher) {
        await window.api.teachers.update(editingTeacher.teacher_id, form);
      } else {
        await window.api.teachers.create(form);
      }
      setModalOpen(false);
      setForm({ ...emptyForm });
      setEditingTeacher(null);
      await loadTeachers();
    } catch (err) {
      console.error('Save error:', err);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(teacherId) {
    try {
      await window.api.teachers.delete(teacherId);
      setDeleteConfirm(null);
      await loadTeachers();
    } catch (err) {
      console.error('Delete error:', err);
    }
  }

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  const columns = [
    {
      key: 'teacher_id',
      label: 'ID',
      render: (row) => (
        <span className="font-mono text-xs bg-purple-50 px-2 py-1 rounded text-purple-700 font-semibold">
          #{row.teacher_id}
        </span>
      ),
    },
    {
      key: 'name',
      label: 'Full Name',
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-xs font-bold">
            {row.name ? row.name.charAt(0).toUpperCase() : '?'}
          </div>
          <span className="font-medium text-surface-800">{row.name}</span>
        </div>
      ),
    },
    {
      key: 'class',
      label: 'Class',
      render: (row) => row.class ? <span className="font-medium text-surface-700">{row.class}</span> : <span className="text-surface-400 italic">None</span>,
    },
    {
      key: 'contact_info',
      label: 'Contact Info',
      render: (row) => row.contact_info || <span className="text-surface-400 italic">Not provided</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); handleEdit(row); }}
            className="p-1.5 rounded-lg hover:bg-brand-50 text-surface-400 hover:text-brand-600 transition-colors"
            title="Edit teacher"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
            </svg>
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setDeleteConfirm(row.teacher_id); }}
            className="p-1.5 rounded-lg hover:bg-red-50 text-surface-400 hover:text-red-500 transition-colors"
            title="Delete teacher"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
            </svg>
          </button>
        </div>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-8 h-8 border-3 border-brand-200 border-t-brand-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-surface-900 tracking-tight">Teachers</h1>
        <p className="text-sm text-surface-500 mt-1">
          Manage your teaching staff. Teachers can be assigned to students.
        </p>
      </div>

      <DataTable
        columns={columns}
        data={teachers}
        searchPlaceholder="Search by name or contact..."
        searchKeys={['name', 'contact_info']}
        emptyMessage="No teachers registered yet. Click 'Add Teacher' to get started."
        actions={
          <button
            id="btn-add-teacher"
            onClick={handleAdd}
            className="btn-lift flex items-center gap-2 px-4 py-2 bg-brand-600 text-white text-sm font-medium rounded-lg hover:bg-brand-700"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add Teacher
          </button>
        }
      />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditingTeacher(null); }}
        title={editingTeacher ? 'Edit Teacher' : 'Add New Teacher'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {editingTeacher && (
            <div>
              <label className="block text-xs font-medium text-surface-500 mb-1">Teacher ID</label>
              <p className="font-mono text-sm bg-surface-50 px-3 py-2 rounded-lg text-purple-700 font-semibold border border-surface-200">
                #{editingTeacher.teacher_id}
              </p>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-surface-500 mb-1" htmlFor="teacher-name">
              Full Name <span className="text-red-400">*</span>
            </label>
            <input
              id="teacher-name"
              type="text"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              required
              placeholder="Enter teacher's full name"
              className="w-full px-3 py-2 text-sm border border-surface-200 rounded-lg bg-white text-surface-800 placeholder-surface-400"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-surface-500 mb-1" htmlFor="teacher-class">
              Class Taught
            </label>
            <input
              id="teacher-class"
              type="text"
              value={form.class}
              onChange={(e) => updateField('class', e.target.value)}
              placeholder="e.g. Grade 10 Mathematics"
              className="w-full px-3 py-2 text-sm border border-surface-200 rounded-lg bg-white text-surface-800 placeholder-surface-400"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-surface-500 mb-1" htmlFor="teacher-contact">
              Contact Info
            </label>
            <input
              id="teacher-contact"
              type="text"
              value={form.contact_info}
              onChange={(e) => updateField('contact_info', e.target.value)}
              placeholder="Phone number or email"
              className="w-full px-3 py-2 text-sm border border-surface-200 rounded-lg bg-white text-surface-800 placeholder-surface-400"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-surface-100">
            <button
              type="button"
              onClick={() => { setModalOpen(false); setEditingTeacher(null); }}
              className="px-4 py-2 text-sm font-medium text-surface-600 bg-surface-100 rounded-lg hover:bg-surface-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-lift px-5 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 disabled:opacity-50"
            >
              {saving ? 'Saving...' : editingTeacher ? 'Update Teacher' : 'Add Teacher'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Confirm Deletion"
        maxWidth="max-w-sm"
      >
        <div className="text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-red-50 flex items-center justify-center">
            <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
          </div>
          <p className="text-sm text-surface-600 mb-1">
            Are you sure you want to delete teacher <strong className="text-surface-900">#{deleteConfirm}</strong>?
          </p>
          <p className="text-xs text-surface-400 mb-5">Students assigned to this teacher will become unassigned.</p>
          <div className="flex justify-center gap-3">
            <button
              onClick={() => setDeleteConfirm(null)}
              className="px-4 py-2 text-sm font-medium text-surface-600 bg-surface-100 rounded-lg hover:bg-surface-200 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => handleDelete(deleteConfirm)}
              className="px-4 py-2 text-sm font-medium text-white bg-red-500 rounded-lg hover:bg-red-600 transition-colors"
            >
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
