/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Inject, Injectable } from '@nestjs/common';
import type { FollowingsRepository } from '@/models/_.js';
import { DI } from '@/di-symbols.js';

@Injectable()
export class RelationAccessService {
  constructor(
    @Inject(DI.followingsRepository)
    private followingsRepository: FollowingsRepository,
  ) {}

  // A mutual relation is defined as both users following each other
  async isMutualRelation(userAId: string, userBId: string): Promise<boolean> {
    if (!userAId || !userBId) return false;

    const aToB = await this.followingsRepository.findOne({
      where: { followerId: userAId, followingId: userBId },
    });
    const bToA = await this.followingsRepository.findOne({
      where: { followerId: userBId, followingId: userAId },
    });

    return Boolean(aToB && bToA);
  }
}
