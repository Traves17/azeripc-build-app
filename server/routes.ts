import { Router } from 'express';
import { IStorage } from './storage.js';
import { PriceScraper } from './price-scraper.js';
import { ComponentType, CreateComponentSchema, CreatePcBuildSchema } from '../shared/schema.js';

export function createRouter(storage: IStorage): Router {
  const router = Router();
  const priceScraper = new PriceScraper();

  // Get components with optional filtering by type
  router.get('/api/components', async (req, res) => {
    try {
      const { type } = req.query;
      const componentType = type ? type as ComponentType : undefined;
      const components = await storage.getComponents(componentType);
      res.json(components);
    } catch (error) {
      console.error('Error fetching components:', error);
      res.status(500).json({ error: 'Failed to fetch components' });
    }
  });

  // Get component by ID
  router.get('/api/components/:id', async (req, res) => {
    try {
      const component = await storage.getComponentById(req.params.id);
      if (!component) {
        return res.status(404).json({ error: 'Component not found' });
      }
      res.json(component);
    } catch (error) {
      console.error('Error fetching component:', error);
      res.status(500).json({ error: 'Failed to fetch component' });
    }
  });

  // Create new component
  router.post('/api/components', async (req, res) => {
    try {
      const componentData = CreateComponentSchema.parse(req.body);
      const component = await storage.createComponent(componentData);
      res.status(201).json(component);
    } catch (error) {
      console.error('Error creating component:', error);
      res.status(400).json({ error: 'Invalid component data' });
    }
  });

  // Update prices from real stores
  router.post('/api/update-prices', async (req, res) => {
    try {
      console.log('Начинаю обновление цен с реальных магазинов...');
      const components = await priceScraper.scrapeRealPrices();
      
      if (components.length > 0) {
        await storage.updatePrices(components);
        console.log(`Обновлено цен: ${components.length} компонентов`);
        res.json({ 
          success: true, 
          updated: components.length,
          message: `Обновлено ${components.length} компонентов с актуальными ценами`
        });
      } else {
        res.json({ 
          success: false, 
          updated: 0,
          message: 'Не удалось получить актуальные цены'
        });
      }
    } catch (error) {
      console.error('Error updating prices:', error);
      res.status(500).json({ error: 'Failed to update prices' });
    }
  });

  // Get PC builds
  router.get('/api/builds', async (req, res) => {
    try {
      const builds = await storage.getPcBuilds();
      res.json(builds);
    } catch (error) {
      console.error('Error fetching builds:', error);
      res.status(500).json({ error: 'Failed to fetch builds' });
    }
  });

  // Get build by ID
  router.get('/api/builds/:id', async (req, res) => {
    try {
      const build = await storage.getPcBuildById(req.params.id);
      if (!build) {
        return res.status(404).json({ error: 'Build not found' });
      }
      res.json(build);
    } catch (error) {
      console.error('Error fetching build:', error);
      res.status(500).json({ error: 'Failed to fetch build' });
    }
  });

  // Create new PC build
  router.post('/api/builds', async (req, res) => {
    try {
      const buildData = CreatePcBuildSchema.parse(req.body);
      const build = await storage.createPcBuild(buildData);
      res.status(201).json(build);
    } catch (error) {
      console.error('Error creating build:', error);
      res.status(400).json({ error: 'Invalid build data' });
    }
  });

  // Update PC build
  router.patch('/api/builds/:id', async (req, res) => {
    try {
      const updates = req.body;
      const build = await storage.updatePcBuild(req.params.id, updates);
      if (!build) {
        return res.status(404).json({ error: 'Build not found' });
      }
      res.json(build);
    } catch (error) {
      console.error('Error updating build:', error);
      res.status(500).json({ error: 'Failed to update build' });
    }
  });

  // Delete PC build
  router.delete('/api/builds/:id', async (req, res) => {
    try {
      const deleted = await storage.deletePcBuild(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Build not found' });
      }
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting build:', error);
      res.status(500).json({ error: 'Failed to delete build' });
    }
  });

  return router;
}