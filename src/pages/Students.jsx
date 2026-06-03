/**
 * Students.jsx
 * 
 * Student management page with a searchable data table, and modal forms
 * for adding, editing, and deleting students. Each student receives a
 * system-generated unique Student ID (e.g. STU-2025-0001).
 */

import React, { useState, useEffect, useCallback } from 'react';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';

const emptyForm = {
  name: '',
  student_phone: '',
  guardian_phone: '',
  class: '',
  teacher_id: '',
};

export default function Students() {
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // Load students and teachers
  const loadData = useCallback(async () => {
    try {
      const [studentsRes, teachersRes] = await Promise.all([
        window.api.students.getAll(),
        window.api.teachers.getAll(),
      ]);
      if (studentsRes.success) setStudents(studentsRes.data);
      if (teachersRes.success) setTeachers(teachersRes.data);
    } catch (err) {
      console.error('Error loading students:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Open modal for adding a new student
  function handleAdd() {
    setEditingStudent(null);
    setForm({ ...emptyForm });
    setModalOpen(true);
  }

  // Open modal for editing an existing student
  function handleEdit(student) {
    setEditingStudent(student);
    setForm({
      name: student.name || '',
      student_phone: student.student_phone || '',
      guardian_phone: student.guardian_phone || '',
      class: student.class || '',
      teacher_id: student.teacher_id || '',
    });
    setModalOpen(true);
  }

  // Save (create or update)
  async function handleSave(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      if (editingStudent) {
        await window.api.students.update(editingStudent.student_id, form);
      } else {
        await window.api.students.create(form);
      }
      setModalOpen(false);
      setForm({ ...emptyForm });
      setEditingStudent(null);
      await loadData();
    } catch (err) {
      console.error('Save error:', err);
    } finally {
      setSaving(false);
    }
  }

  // Delete a student
  async function handleDelete(studentId) {
    try {
      await window.api.students.delete(studentId);
      setDeleteConfirm(null);
      await loadData();
    } catch (err) {
      console.error('Delete error:', err);
    }
  }

  // Update form field
  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  // When a teacher is selected, auto-fill the class from the teacher's class
  function handleTeacherChange(teacherId) {
    const id = teacherId ? Number(teacherId) : '';
    const selectedTeacher = teachers.find((t) => t.teacher_id === id);
    setForm((prev) => ({
      ...prev,
      teacher_id: id,
      class: selectedTeacher?.class || '',
    }));
  }

  // Table column definitions
  const columns = [
    {
      key: 'student_id',
      label: 'Student ID',
      render: (row) => (
        <span className="font-mono text-xs bg-surface-50 px-2 py-1 rounded text-brand-700 font-semibold">
          {row.student_id}
        </span>
      ),
    },
    { key: 'name', label: 'Full Name' },
    { key: 'student_phone', label: 'Phone' },
    { key: 'guardian_phone', label: 'Guardian Phone' },
    { key: 'class', label: 'Class' },
    {
      key: 'teacher_name',
      label: 'Teacher',
      render: (row) => row.teacher_name || <span className="text-surface-400 italic">Unassigned</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); handleEdit(row); }}
            className="p-1.5 rounded-lg hover:bg-brand-50 text-surface-400 hover:text-brand-600 transition-colors"
            title="Edit student"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
            </svg>
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setDeleteConfirm(row.student_id); }}
            className="p-1.5 rounded-lg hover:bg-red-50 text-surface-400 hover:text-red-500 transition-colors"
            title="Delete student"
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
        <h1 className="text-2xl font-bold text-surface-900 tracking-tight">Students</h1>
        <p className="text-sm text-surface-500 mt-1">
          Manage student registrations. Each student receives a unique auto-generated ID.
        </p>
      </div>

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={students}
        searchPlaceholder="Search by name, ID, or class..."
        searchKeys={['name', 'student_id', 'class', 'student_phone']}
        emptyMessage="No students enrolled yet. Click 'Add Student' to get started."
        actions={
          <button
            id="btn-add-student"
            onClick={handleAdd}
            className="btn-lift flex items-center gap-2 px-4 py-2 bg-brand-600 text-white text-sm font-medium rounded-lg hover:bg-brand-700"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add Student
          </button>
        }
      />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditingStudent(null); }}
        title={editingStudent ? 'Edit Student' : 'Add New Student'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {/* If editing, show current Student ID */}
          {editingStudent && (
            <div>
              <label className="block text-xs font-medium text-surface-500 mb-1">Student ID</label>
              <p className="font-mono text-sm bg-surface-50 px-3 py-2 rounded-lg text-brand-700 font-semibold border border-surface-200">
                {editingStudent.student_id}
              </p>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-surface-500 mb-1" htmlFor="field-name">
              Full Name <span className="text-red-400">*</span>
            </label>
            <input
              id="field-name"
              type="text"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              required
              placeholder="Enter student's full name"
              className="w-full px-3 py-2 text-sm border border-surface-200 rounded-lg bg-white text-surface-800 placeholder-surface-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-surface-500 mb-1" htmlFor="field-phone">
                Student Phone
              </label>
              <input
                id="field-phone"
                type="text"
                value={form.student_phone}
                onChange={(e) => updateField('student_phone', e.target.value)}
                placeholder="Phone number"
                className="w-full px-3 py-2 text-sm border border-surface-200 rounded-lg bg-white text-surface-800 placeholder-surface-400"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-surface-500 mb-1" htmlFor="field-guardian">
                Guardian Phone
              </label>
              <input
                id="field-guardian"
                type="text"
                value={form.guardian_phone}
                onChange={(e) => updateField('guardian_phone', e.target.value)}
                placeholder="Guardian's number"
                className="w-full px-3 py-2 text-sm border border-surface-200 rounded-lg bg-white text-surface-800 placeholder-surface-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-surface-500 mb-1" htmlFor="field-teacher">
                Assigned Teacher
              </label>
              <select
                id="field-teacher"
                value={form.teacher_id}
                onChange={(e) => handleTeacherChange(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-surface-200 rounded-lg bg-white text-surface-800"
              >
                <option value="">— Select Teacher —</option>
                {teachers.map((t) => (
                  <option key={t.teacher_id} value={t.teacher_id}>
                    {t.name}{t.class ? ` (${t.class})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-surface-500 mb-1" htmlFor="field-class">
                Class / Course
              </label>
              <input
                id="field-class"
                type="text"
                value={form.class}
                onChange={(e) => updateField('class', e.target.value)}
                readOnly={!!(form.teacher_id && teachers.find(t => t.teacher_id === form.teacher_id)?.class)}
                placeholder="Select a teacher to auto-fill"
                className={`w-full px-3 py-2 text-sm border rounded-lg ${
                  form.teacher_id && teachers.find(t => t.teacher_id === form.teacher_id)?.class
                    ? 'bg-surface-50 border-brand-200 text-brand-700 cursor-not-allowed'
                    : 'bg-white border-surface-200 text-surface-800 placeholder-surface-400'
                }`}
              />
              {form.teacher_id && teachers.find(t => t.teacher_id === form.teacher_id)?.class && (
                <p className="text-[10px] text-brand-500 mt-1">Auto-filled from selected teacher's class</p>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-3 border-t border-surface-100">
            <button
              type="button"
              onClick={() => { setModalOpen(false); setEditingStudent(null); }}
              className="px-4 py-2 text-sm font-medium text-surface-600 bg-surface-100 rounded-lg hover:bg-surface-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-lift px-5 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 disabled:opacity-50"
            >
              {saving ? 'Saving...' : editingStudent ? 'Update Student' : 'Add Student'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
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
            Are you sure you want to delete student <strong className="text-surface-900">{deleteConfirm}</strong>?
          </p>
          <p className="text-xs text-surface-400 mb-5">This action cannot be undone. All related attendance and payment records will also be removed.</p>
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
