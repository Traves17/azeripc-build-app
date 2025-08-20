import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { PriceScraper } from "./services/price-scraper";
import { PowerCalculator } from "./services/power-calculator";
import { ComponentType } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  const priceScraper = new PriceScraper();
  const powerCalculator = new PowerCalculator();

  // Get all components or filter by type
  app.get("/api/components", async (req, res) => {
    try {
      const type = req.query.type as ComponentType | undefined;
      const components = await storage.getComponents(type);
      res.json(components);
    } catch (error) {
      console.error('Error fetching components:', error);
      res.status(500).json({ error: "Failed to fetch components" });
    }
  });

  // Get specific component
  app.get("/api/components/:id", async (req, res) => {
    try {
      const component = await storage.getComponent(req.params.id);
      if (!component) {
        return res.status(404).json({ error: "Component not found" });
      }
      res.json(component);
    } catch (error) {
      console.error('Error fetching component:', error);
      res.status(500).json({ error: "Failed to fetch component" });
    }
  });

  // Update component prices (manual trigger for price scraping)
  app.post("/api/components/update-prices", async (req, res) => {
    try {
      console.log('Manual price update triggered');
      const newComponents = await priceScraper.scrapeAllRealPrices();
      
      // Update existing components with new prices
      for (const newComponent of newComponents) {
        await storage.createComponent(newComponent);
      }
      
      res.json({ 
        message: "Prices updated successfully", 
        count: newComponents.length 
      });
    } catch (error) {
      console.error('Error updating prices:', error);
      res.status(500).json({ error: "Failed to update prices" });
    }
  });

  // Calculate power consumption for build
  app.post("/api/build/power", async (req, res) => {
    try {
      const { componentIds } = req.body;
      
      if (!Array.isArray(componentIds)) {
        return res.status(400).json({ error: "componentIds must be an array" });
      }

      const components = [];
      for (const id of componentIds) {
        const component = await storage.getComponent(id);
        if (component) {
          components.push(component);
        }
      }

      const powerConsumption = powerCalculator.calculatePowerConsumption(components);
      res.json(powerConsumption);
    } catch (error) {
      console.error('Error calculating power:', error);
      res.status(500).json({ error: "Failed to calculate power consumption" });
    }
  });

  // Check PSU compatibility
  app.post("/api/build/psu-compatibility", async (req, res) => {
    try {
      const { componentIds, psuId } = req.body;
      
      if (!Array.isArray(componentIds)) {
        return res.status(400).json({ error: "componentIds must be an array" });
      }

      const components = [];
      for (const id of componentIds) {
        const component = await storage.getComponent(id);
        if (component) {
          components.push(component);
        }
      }

      let psu = undefined;
      if (psuId) {
        psu = await storage.getComponent(psuId);
      }

      const compatibility = powerCalculator.checkPsuCompatibility(components, psu);
      res.json(compatibility);
    } catch (error) {
      console.error('Error checking PSU compatibility:', error);
      res.status(500).json({ error: "Failed to check PSU compatibility" });
    }
  });

  // Save a build configuration
  app.post("/api/builds", async (req, res) => {
    try {
      const { components, totalPrice, totalPower } = req.body;
      
      const build = await storage.createBuild({
        components,
        totalPrice: totalPrice || 0,
        totalPower: totalPower || 0
      });

      res.json(build);
    } catch (error) {
      console.error('Error creating build:', error);
      res.status(500).json({ error: "Failed to create build" });
    }
  });

  // Get a build configuration
  app.get("/api/builds/:id", async (req, res) => {
    try {
      const build = await storage.getBuild(req.params.id);
      if (!build) {
        return res.status(404).json({ error: "Build not found" });
      }
      res.json(build);
    } catch (error) {
      console.error('Error fetching build:', error);
      res.status(500).json({ error: "Failed to fetch build" });
    }
  });

  // Start automated price scraping (runs every 15 minutes)
  const startPriceScraping = () => {
    setInterval(async () => {
      try {
        console.log('🔄 Automated price update starting...');
        const newComponents = await priceScraper.scrapeAllRealPrices();
        
        // Update components in storage
        for (const newComponent of newComponents) {
          await storage.createComponent(newComponent);
        }
        
        console.log(`✅ Automated price update completed - ${newComponents.length} components updated`);
      } catch (error) {
        console.error('❌ Automated price update failed:', error);
      }
    }, 15 * 60 * 1000); // 15 minutes
  };

  // Start price scraping after 30 seconds (to allow server to fully start)
  setTimeout(startPriceScraping, 30000);

  const httpServer = createServer(app);
  return httpServer;
}
