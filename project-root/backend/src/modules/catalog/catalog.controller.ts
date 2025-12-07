// Catalog controller

import { Request, Response, NextFunction } from "express";

import { CatalogService } from "./catalog.service";
import {
	Lot,
	Series,
	Tier,
	TierConfig,
	CardDefinition,
	CardDefinitionFilters,
	LotFilters,
} from "./catalog.types";

/**
 * Factory that creates catalog controller handlers bound to a CatalogService.
 */
export function createCatalogController(service: CatalogService) {
	/**
	 * GET /catalog/lots/:lotId
	 */
	async function getLotById(req: Request, res: Response, next: NextFunction) {
		try {
			const { lotId } = req.params;
			const lot = await service.getLotById(lotId);
			return res.json({ success: true, data: lot });
		} catch (err) {
			return next(err);
		}
	}

	/**
	 * POST /catalog/lots
	 */
	async function createLot(req: Request, res: Response, next: NextFunction) {
		try {
			const { year, month, status } = req.body;
			const y = Number(year);
			const m = Number(month);
			if (!Number.isInteger(y) || y <= 0) throw new Error("Invalid year");
			if (!Number.isInteger(m) || m < 1 || m > 12) throw new Error("Invalid month");
			const lot = await service.createLot({ year: y, month: m, status });
			return res.status(201).json({ success: true, data: lot });
		} catch (err) {
			return next(err);
		}
	}

	/**
	 * POST /catalog/lots/:lotId/publish
	 */
	async function publishLot(req: Request, res: Response, next: NextFunction) {
		try {
			const { lotId } = req.params;
			const lot = await service.publishLot(lotId);
			return res.json({ success: true, data: lot });
		} catch (err) {
			return next(err);
		}
	}

	/**
	 * POST /catalog/lots/:lotId/close
	 */
	async function closeLot(req: Request, res: Response, next: NextFunction) {
		try {
			const { lotId } = req.params;
			const lot = await service.closeLot(lotId);
			return res.json({ success: true, data: lot });
		} catch (err) {
			return next(err);
		}
	}

	/**
	 * GET /catalog/lots/active
	 */
	async function listActiveLots(req: Request, res: Response, next: NextFunction) {
		try {
			const lots = await service.listActiveLots();
			return res.json({ success: true, data: lots });
		} catch (err) {
			return next(err);
		}
	}

	// --- Series -------------------------------------------------------------
	/**
	 * GET /catalog/lots/:lotId/series
	 */
	async function listSeriesByLot(req: Request, res: Response, next: NextFunction) {
		try {
			const { lotId } = req.params;
			const list = await service.listSeriesByLot(lotId);
			return res.json({ success: true, data: list });
		} catch (err) {
			return next(err);
		}
	}

	/**
	 * POST /catalog/lots/:lotId/series
	 */
	async function createSeries(req: Request, res: Response, next: NextFunction) {
		try {
			const { lotId } = req.params;
			const { index, code, name, description, theme } = req.body;
			const idx = Number(index);
			if (!Number.isInteger(idx) || idx < 0) throw new Error("Invalid series index");
			const input = {
				lotId,
				index: idx,
				code: String(code),
				name: String(name),
				description: description ? String(description) : undefined,
				theme: theme ? String(theme) : undefined,
			};
			const s = await service.createSeries(input);
			return res.status(201).json({ success: true, data: s });
		} catch (err) {
			return next(err);
		}
	}

	/**
	 * PUT /catalog/series/:seriesId
	 */
	async function updateSeries(req: Request, res: Response, next: NextFunction) {
		try {
			const { seriesId } = req.params;
			const { name, description, theme } = req.body;
			const input = {
				name: name ? String(name) : undefined,
				description: description ? String(description) : undefined,
				theme: theme ? String(theme) : undefined,
			};
			const updated = await service.updateSeries(seriesId, input);
			return res.json({ success: true, data: updated });
		} catch (err) {
			return next(err);
		}
	}

	// --- Tiers --------------------------------------------------------------
	/**
	 * GET /catalog/lots/:lotId/tiers
	 */
	async function listTiersByLot(req: Request, res: Response, next: NextFunction) {
		try {
			const { lotId } = req.params;
			const list = await service.listTiersByLot(lotId);
			return res.json({ success: true, data: list });
		} catch (err) {
			return next(err);
		}
	}

	/**
	 * POST /catalog/lots/:lotId/tiers/define
	 * Body: TierConfig[]
	 */
	async function defineTiersForLot(req: Request, res: Response, next: NextFunction) {
		try {
			const { lotId } = req.params;
			const configs: TierConfig[] = req.body;
			if (!Array.isArray(configs)) throw new Error("Invalid tier configuration payload");
			const created = await service.defineTiersForLot(lotId, configs);
			return res.status(201).json({ success: true, data: created });
		} catch (err) {
			return next(err);
		}
	}

	// --- Card definitions --------------------------------------------------
	/**
	 * POST /catalog/lots/:lotId/cards/generate
	 */
	async function generateCardDefinitionsForLot(req: Request, res: Response, next: NextFunction) {
		try {
			const { lotId } = req.params;
			const created = await service.generateCardDefinitionsForLot(lotId);
			return res.status(201).json({ success: true, data: created });
		} catch (err) {
			return next(err);
		}
	}

	/**
	 * GET /catalog/cards
	 * Query params: lotId?, seriesId?, tierId?, year?, month?
	 */
	async function listCardDefinitions(req: Request, res: Response, next: NextFunction) {
		try {
			const { lotId, seriesId, tierId, year, month } = req.query;
			const filters: CardDefinitionFilters = {};
			if (lotId) filters.lotId = String(lotId);
			if (seriesId) filters.seriesId = String(seriesId);
			if (tierId) filters.tierId = String(tierId);
			if (year !== undefined) {
				const y = Number(year);
				if (Number.isFinite(y)) filters.year = y;
			}
			if (month !== undefined) {
				const m = Number(month);
				if (Number.isFinite(m)) filters.month = m;
			}
			const list = await service.listCardDefinitions(filters);
			return res.json({ success: true, data: list });
		} catch (err) {
			return next(err);
		}
	}

	/**
	 * GET /catalog/cards/:cardId
	 */
	async function getCardDefinition(req: Request, res: Response, next: NextFunction) {
		try {
			const { cardId } = req.params;
			const card = await service.getCardDefinitionById(cardId);
			if (!card) return res.status(404).json({ success: false, error: "Card definition not found" });
			return res.json({ success: true, data: card });
		} catch (err) {
			return next(err);
		}
	}

	/**
	 * POST /catalog/cards
	 */
	async function createCardDefinition(req: Request, res: Response, next: NextFunction) {
		try {
			const card = await service.createCardDefinition(req.body);
			return res.status(201).json({ success: true, data: card });
		} catch (err) {
			return next(err);
		}
	}

	/**
	 * PUT /catalog/cards/:cardId
	 */
	async function updateCardDefinition(req: Request, res: Response, next: NextFunction) {
		try {
			const { cardId } = req.params;
			const card = await service.updateCardDefinition(cardId, req.body);
			return res.json({ success: true, data: card });
		} catch (err) {
			return next(err);
		}
	}

	/**
	 * DELETE /catalog/cards/:cardId
	 */
	async function deleteCardDefinition(req: Request, res: Response, next: NextFunction) {
		try {
			const { cardId } = req.params;
			await service.deleteCardDefinition(cardId);
			return res.status(204).send();
		} catch (err) {
			return next(err);
		}
	}

	return {
		getLotById,
		createLot,
		publishLot,
		closeLot,
		listActiveLots,
		listSeriesByLot,
		createSeries,
		updateSeries,
		listTiersByLot,
		defineTiersForLot,
		generateCardDefinitionsForLot,
		listCardDefinitions,
		getCardDefinition,
		createCardDefinition,
		updateCardDefinition,
		deleteCardDefinition,
	};
}
