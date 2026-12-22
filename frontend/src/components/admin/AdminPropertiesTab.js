'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, PlusCircle, Star, Trash2 } from 'lucide-react';
import { AREA_UNITS } from '@/data/properties';
import { formatArea, formatIndianCurrency } from '@/lib/formatters';
import {
  archiveAdminProperty,
  createAdminCategory,
  createAdminProperty,
  updateAdminProperty,
  uploadSubmissionMedia,
} from '@/lib/api';

export default function AdminPropertiesTab({ properties, categories, onReload, onNotify, onError }) {
  const [search, setSearch] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [editingProp, setEditingProp] = useState(null);

  const [form, setForm] = useState({
    title: '',
    categoryId: categories[0]?.id || '',
    state: 'Himachal Pradesh',
    district: 'Solan',
    city: '',
    locality: '',
    areaValue: '',
    areaUnit: 'Bigha',
    askingPrice: '',
    priceOnRequest: false,
    isNegotiable: true,
    roadAccess: 'Paved Motorable Road',
    roadWidth: '',
    waterFacility: 'Available',
    electricityFacility: 'Available',
    terrain: '',
    boundaryStatus: 'Demarcated',
    nearbyLandmarks: '',
    description: '',
    features: '',
    privateAddress: '',
    ownerNamePrivate: '',
    ownerPhonePrivate: '',
    ownerEmailPrivate: '',
    internalRemarks: '',
    isFeatured: false,
    isPublished: true,
    media: [],
  });

  const filtered = properties.filter((p) => {
    if (!search.trim()) return true;
    const kw = search.toLowerCase();
    return (
      p.title.toLowerCase().includes(kw) ||
      p.propertyCode.toLowerCase().includes(kw) ||
      p.city.toLowerCase().includes(kw) ||
      p.district.toLowerCase().includes(kw)
    );
  });

  const handleUploadPhotos = async (files) => {
    if (!files || files.length === 0) return;
    try {
      const uploaded = await uploadSubmissionMedia(files, 'IMAGE');
      setForm((prev) => ({ ...prev, media: [...prev.media, ...uploaded] }));
    } catch (err) {
      onError(err.message);
    }
  };

  const handleCreateProperty = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await createAdminProperty({
        ...form,
        categoryId: form.categoryId || categories[0]?.id,
      });
      onNotify(`Property ${res.propertyCode} created.`);
      setShowAddForm(false);
      setForm((prev) => ({ ...prev, title: '', city: '', locality: '', areaValue: '', askingPrice: '', media: [] }));
      await onReload();
    } catch (err) {
      onError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingProp) return;
    setSaving(true);
    try {
      await updateAdminProperty(editingProp.id, editingProp);
      onNotify(`Updated ${editingProp.propertyCode}.`);
      setEditingProp(null);
      await onReload();
    } catch (err) {
      onError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleFlag = async (prop, patch) => {
    try {
      await updateAdminProperty(prop.id, patch);
      onNotify(`Updated ${prop.propertyCode}.`);
      await onReload();
    } catch (err) {
      onError(err.message);
    }
  };

  const handleArchive = async (prop) => {
    try {
      await archiveAdminProperty(prop.id);
      onNotify(`Archived ${prop.propertyCode}.`);
      await onReload();
    } catch (err) {
      onError(err.message);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      await createAdminCategory({ name: newCatName.trim() });
      setNewCatName('');
      onNotify('Category added.');
      await onReload();
    } catch (err) {
      onError(err.message);
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div className="bg-white border border-averon rounded-3 p-3 px-4 shadow-sm d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div className="d-flex flex-wrap align-items-center gap-2">
          <input
            type="text"
            className="form-control form-control-sm"
            style={{ width: 260 }}
            placeholder="Search properties by title, ID, city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <form onSubmit={handleAddCategory} className="d-flex gap-1">
            <input
              type="text"
              className="form-control form-control-sm"
              style={{ width: 170 }}
              placeholder="New category name"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
            />
            <button type="submit" className="btn btn-averon-outline btn-sm text-nowrap">
              Add Category
            </button>
          </form>
        </div>

        <button
          type="button"
          className="btn btn-averon-primary btn-sm d-inline-flex align-items-center gap-2"
          onClick={() => setShowAddForm((v) => !v)}
        >
          <PlusCircle size={15} />
          <span>{showAddForm ? 'Close Property Form' : 'Add Property Manually'}</span>
        </button>
      </div>

      {/* Add Property Form */}
      {showAddForm && (
        <form onSubmit={handleCreateProperty} className="bg-white border border-averon rounded-3 p-4 shadow-sm">
          <h2 className="h5 font-serif text-averon-green mb-3">Add Property Manually (AVERON Sourced)</h2>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Title *</label>
              <input
                type="text"
                className="form-control form-control-sm"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Category *</label>
              <select
                className="form-select form-select-sm"
                value={form.categoryId || categories[0]?.id || ''}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">State</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
              />
            </div>

            <div className="col-md-3">
              <label className="form-label small fw-semibold">District *</label>
              <input
                type="text"
                className="form-control form-control-sm"
                required
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">City *</label>
              <input
                type="text"
                className="form-control form-control-sm"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Locality</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={form.locality}
                onChange={(e) => setForm({ ...form, locality: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Asking Price (₹)</label>
              <input
                type="number"
                className="form-control form-control-sm"
                value={form.askingPrice}
                onChange={(e) => setForm({ ...form, askingPrice: e.target.value })}
              />
            </div>

            <div className="col-md-2">
              <label className="form-label small fw-semibold">Area *</label>
              <input
                type="number"
                step="0.01"
                required
                className="form-control form-control-sm"
                value={form.areaValue}
                onChange={(e) => setForm({ ...form, areaValue: e.target.value })}
              />
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold">Unit</label>
              <select
                className="form-select form-select-sm"
                value={form.areaUnit}
                onChange={(e) => setForm({ ...form, areaUnit: e.target.value })}
              >
                {AREA_UNITS.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Road Access &amp; Width</label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="e.g. 18 ft Paved Road"
                value={form.roadWidth}
                onChange={(e) => setForm({ ...form, roadWidth: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Upload Photos</label>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="form-control form-control-sm"
                onChange={(e) => handleUploadPhotos(e.target.files)}
              />
            </div>

            <div className="col-12">
              <label className="form-label small fw-semibold">Public Description</label>
              <textarea
                rows={2}
                className="form-control form-control-sm"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div className="col-md-4">
              <label className="form-label small fw-semibold">Private Owner Name (Admin Only)</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={form.ownerNamePrivate}
                onChange={(e) => setForm({ ...form, ownerNamePrivate: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Private Owner Phone (Admin Only)</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={form.ownerPhonePrivate}
                onChange={(e) => setForm({ ...form, ownerPhonePrivate: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Private Address / Remarks</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={form.privateAddress}
                onChange={(e) => setForm({ ...form, privateAddress: e.target.value })}
              />
            </div>

            <div className="col-12 d-flex flex-wrap align-items-center gap-4">
              <div className="form-check small">
                <input
                  id="adm-pub"
                  type="checkbox"
                  className="form-check-input"
                  checked={form.isPublished}
                  onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                />
                <label htmlFor="adm-pub" className="form-check-label">Publish Immediately</label>
              </div>
              <div className="form-check small">
                <input
                  id="adm-feat"
                  type="checkbox"
                  className="form-check-input"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                />
                <label htmlFor="adm-feat" className="form-check-label">Mark Featured</label>
              </div>
              <button type="submit" disabled={saving} className="btn btn-averon-gold btn-sm px-4 ms-auto">
                {saving ? 'Saving...' : 'Create Property'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Edit Modal / Inline Panel */}
      {editingProp && (
        <form onSubmit={handleSaveEdit} className="bg-white border border-2 border-success rounded-3 p-4 shadow-sm">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h5 font-serif text-averon-green mb-0">Edit {editingProp.propertyCode}</h2>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setEditingProp(null)}>
              Cancel
            </button>
          </div>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Title</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={editingProp.title}
                onChange={(e) => setEditingProp({ ...editingProp, title: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Asking Price (₹)</label>
              <input
                type="number"
                className="form-control form-control-sm"
                value={editingProp.askingPrice ?? ''}
                onChange={(e) => setEditingProp({ ...editingProp, askingPrice: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Listing Status</label>
              <select
                className="form-select form-select-sm"
                value={editingProp.listingStatus}
                onChange={(e) => setEditingProp({ ...editingProp, listingStatus: e.target.value })}
              >
                <option value="AVAILABLE">AVAILABLE</option>
                <option value="UNDER_NEGOTIATION">UNDER_NEGOTIATION</option>
                <option value="SOLD">SOLD</option>
                <option value="ARCHIVED">ARCHIVED</option>
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Private Owner Name</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={editingProp.ownerNamePrivate}
                onChange={(e) => setEditingProp({ ...editingProp, ownerNamePrivate: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Private Owner Phone</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={editingProp.ownerPhonePrivate}
                onChange={(e) => setEditingProp({ ...editingProp, ownerPhonePrivate: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Internal Remarks</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={editingProp.internalRemarks}
                onChange={(e) => setEditingProp({ ...editingProp, internalRemarks: e.target.value })}
              />
            </div>
            <div className="col-12">
              <button type="submit" disabled={saving} className="btn btn-averon-primary btn-sm px-4">
                {saving ? 'Updating...' : 'Save Property Changes'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Properties Table */}
      <div className="bg-white border border-averon rounded-3 p-4 shadow-sm">
        <div className="table-responsive">
          <table className="table table-sm align-middle mb-0">
            <thead className="small text-averon-muted">
              <tr>
                <th>Code</th>
                <th>Property</th>
                <th>Location</th>
                <th>Price / Area</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody className="small">
              {filtered.map((prop) => (
                <tr key={prop.id}>
                  <td className="font-monospace">{prop.propertyCode}</td>
                  <td>
                    <div className="fw-semibold text-dark">{prop.title}</div>
                    <div className="text-averon-muted">{prop.categoryName}</div>
                  </td>
                  <td>{prop.city}, {prop.district}</td>
                  <td>
                    <div className="fw-semibold text-averon-green">
                      {formatIndianCurrency(prop.askingPrice, prop.priceOnRequest)}
                    </div>
                    <div className="text-averon-muted">{formatArea(prop.areaValue, prop.areaUnit)}</div>
                  </td>
                  <td>
                    <div className="d-flex flex-column gap-1">
                      <span className={`badge ${prop.isPublished ? 'bg-success' : 'bg-secondary'}`}>
                        {prop.isPublished ? 'Published' : 'Unpublished'}
                      </span>
                      <span className="badge bg-light text-dark border">{prop.listingStatus}</span>
                    </div>
                  </td>
                  <td>
                    <div className="d-flex flex-wrap gap-1">
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm py-0 px-2"
                        onClick={() => setEditingProp(prop)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm py-0 px-2 ${prop.isPublished ? 'btn-outline-warning' : 'btn-outline-success'}`}
                        onClick={() => toggleFlag(prop, { isPublished: !prop.isPublished })}
                        title={prop.isPublished ? 'Unpublish' : 'Publish'}
                      >
                        {prop.isPublished ? <EyeOff size={13} /> : <Eye size={13} />}
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm py-0 px-2 ${prop.isFeatured ? 'btn-warning' : 'btn-outline-secondary'}`}
                        onClick={() => toggleFlag(prop, { isFeatured: !prop.isFeatured })}
                        title="Toggle Featured"
                      >
                        <Star size={13} />
                      </button>
                      {prop.isPublished && (
                        <Link href={`/property/${prop.slug}`} className="btn btn-outline-primary btn-sm py-0 px-2">
                          View
                        </Link>
                      )}
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm py-0 px-2"
                        onClick={() => handleArchive(prop)}
                        title="Archive"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
