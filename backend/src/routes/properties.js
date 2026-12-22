import { Router } from 'express';
import { getPublicProperties, getPublicPropertyBySlug, getPublishedTestimonials } from '../services/propertyService.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const q = req.query;
    const data = await getPublicProperties({
      q: q.q || '',
      category: q.category || '',
      group: q.group || '',
      district: q.district || '',
      city: q.city || '',
      locality: q.locality || '',
      minPrice: q.minPrice || '',
      maxPrice: q.maxPrice || '',
      minArea: q.minArea || '',
      maxArea: q.maxArea || '',
      areaUnit: q.areaUnit || '',
      roadAccess: q.roadAccess || '',
      waterFacility: q.waterFacility || '',
      electricityFacility: q.electricityFacility || '',
      status: q.status || '',
      featured: q.featured || '',
      sort: q.sort || 'recent',
      page: q.page || 1,
      limit: q.limit || 24,
    });

    res.json({ ok: true, ...data });
  } catch (error) {
    console.error('GET /api/properties error:', error);
    res.status(500).json({ ok: false, error: 'Failed to load properties' });
  }
});

router.get('/testimonials', async (_req, res) => {
  try {
    const items = await getPublishedTestimonials();
    res.json({ ok: true, items });
  } catch (error) {
    console.error('GET /api/properties/testimonials error:', error);
    res.status(500).json({ ok: false, error: 'Failed to load testimonials' });
  }
});

router.get('/:slug', async (req, res) => {
  try {
    const result = await getPublicPropertyBySlug(req.params.slug);
    if (!result) {
      return res.status(404).json({ ok: false, error: 'Property not found' });
    }
    return res.json({ ok: true, ...result });
  } catch (error) {
    console.error('GET /api/properties/:slug error:', error);
    return res.status(500).json({ ok: false, error: 'Failed to load property details' });
  }
});

export default router;
