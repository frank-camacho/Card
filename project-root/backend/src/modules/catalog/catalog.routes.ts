// Catalog routes

import { Router } from "express";
import { createCatalogController } from "./catalog.controller";
import { CatalogService } from "./catalog.service";

/**
 * Create an Express router for the catalog module and bind controller handlers.
 * The service instance must be provided by the caller (composition root).
 */
export function createCatalogRouter(service: CatalogService) {
	const controller = createCatalogController(service);
	const router = Router();

	// Root of /api/catalog
	router.get("/", (_req, res) => res.json({ status: "ok", message: "Catalog module" }));

	// LOTS
	router.get("/lots/:lotId", controller.getLotById);
	router.post("/lots", controller.createLot);
	router.post("/lots/:lotId/publish", controller.publishLot);
	router.post("/lots/:lotId/close", controller.closeLot);
	router.get("/lots/active", controller.listActiveLots);

	// SERIES
	router.get("/lots/:lotId/series", controller.listSeriesByLot);
	router.post("/lots/:lotId/series", controller.createSeries);
	router.put("/series/:seriesId", controller.updateSeries);

	// TIERS
	router.get("/lots/:lotId/tiers", controller.listTiersByLot);
	router.post("/lots/:lotId/tiers/define", controller.defineTiersForLot);

	// CARD DEFINITIONS
	router.post("/lots/:lotId/cards/generate", controller.generateCardDefinitionsForLot);
	router.get("/cards", controller.listCardDefinitions);
	router.get("/cards/:cardId", controller.getCardDefinition);
	router.post("/cards", controller.createCardDefinition);
	router.put("/cards/:cardId", controller.updateCardDefinition);
	router.delete("/cards/:cardId", controller.deleteCardDefinition);

	return router;
}
