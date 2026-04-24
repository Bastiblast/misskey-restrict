/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Inject, Injectable } from '@nestjs/common';
import type { NotesRepository } from '@/models/_.js';
import { Endpoint } from '@/server/api/endpoint-base.js';
import { QueryService } from '@/core/QueryService.js';
import { NoteEntityService } from '@/core/entities/NoteEntityService.js';
import { DI } from '@/di-symbols.js';
import { RelationAccessService } from '@/core/RelationAccessService.js';

export const meta = {
	tags: ['notes'],

	requireCredential: false,

	res: {
		type: 'array',
		optional: false, nullable: false,
		items: {
			type: 'object',
			optional: false, nullable: false,
			ref: 'Note',
		},
	},
} as const;

export const paramDef = {
	type: 'object',
	properties: {
		noteId: { type: 'string', format: 'misskey:id' },
		sinceId: { type: 'string', format: 'misskey:id' },
		untilId: { type: 'string', format: 'misskey:id' },
		sinceDate: { type: 'integer' },
		untilDate: { type: 'integer' },
		limit: { type: 'integer', minimum: 1, maximum: 100, default: 10 },
	},
	required: ['noteId'],
} as const;

@Injectable()
export default class extends Endpoint<typeof meta, typeof paramDef> { // eslint-disable-line import/no-default-export
    constructor(
        @Inject(DI.notesRepository)
        private notesRepository: NotesRepository,

        private relationAccessService: RelationAccessService,

        private noteEntityService: NoteEntityService,
        private queryService: QueryService,
    ) {
        super(meta, paramDef, async (ps, me) => {
            // 1) Load parent note to determine the original author
            const parentNote = await this.notesRepository.findOne({ where: { id: ps.noteId }, relations: ['user'] });

            // 2) Check mutual relation between viewer and parent author
            const viewerId = me?.id ?? null;
            const parentOwnerId = parentNote?.user?.id ?? null;
            if (parentOwnerId == null) {
                return [];
            }
            const canAccessParent = await this.relationAccessService.canAccessContent(viewerId, parentOwnerId);
            if (!canAccessParent) {
                return [];
            }

            // 3) Build query for replies (notes whose replyId is the parent note)
            const query = this.queryService.makePaginationQuery(this.notesRepository.createQueryBuilder('note'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate)
                .andWhere('note.replyId = :replyId', { replyId: ps.noteId })
                .innerJoinAndSelect('note.user', 'user')
                .leftJoinAndSelect('note.reply', 'reply')
                .leftJoinAndSelect('note.renote', 'renote')
                .leftJoinAndSelect('reply.user', 'replyUser')
                .leftJoinAndSelect('renote.user', 'renoteUser');

            this.queryService.generateVisibilityQuery(query, me);
            this.queryService.generateBaseNoteFilteringQuery(query, me);

            const timeline = await query.limit(ps.limit).getMany();

            // 4) Filter replies by mutual relation with viewer: keep only replies authored by users that viewer can access
            const replyAuthors = timeline.map(n => n.user?.id).filter((id): id is string => typeof id === 'string');
            const mutualAllowedIds = await this.relationAccessService.filterMutualRelations(viewerId, replyAuthors);
            const filteredTimeline = timeline.filter(n => (n.user?.id ? mutualAllowedIds.includes(n.user.id) : false));

            return await this.noteEntityService.packMany(filteredTimeline, me);
        });
    }
}
