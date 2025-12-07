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

	// LOTS
	router.get("/catalog/lots/:lotId", controller.getLotById);
	router.post("/catalog/lots", controller.createLot);
	router.post("/catalog/lots/:lotId/publish", controller.publishLot);
	router.post("/catalog/lots/:lotId/close", controller.closeLot);
	router.get("/catalog/lots/active", controller.listActiveLots);

	// SERIES
	router.get("/catalog/lots/:lotId/series", controller.listSeriesByLot);
	router.post("/catalog/lots/:lotId/series", controller.createSeries);
	router.put("/catalog/series/:seriesId", controller.updateSeries);

	// TIERS
	router.get("/catalog/lots/:lotId/tiers", controller.listTiersByLot);
	router.post("/catalog/lots/:lotId/tiers/define", controller.defineTiersForLot);

	// CARD DEFINITIONS
	router.post("/catalog/lots/:lotId/cards/generate", controller.generateCardDefinitionsForLot);
	router.get("/catalog/cards", controller.listCardDefinitions);
	router.get("/catalog/cards/:cardId", controller.getCardDefinition);
	router.post("/catalog/cards", controller.createCardDefinition);
	router.put("/catalog/cards/:cardId", controller.updateCardDefinition);
	router.delete("/catalog/cards/:cardId", controller.deleteCardDefinition);

	return router;
}
