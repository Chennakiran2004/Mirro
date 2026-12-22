import { action, computed, computedStruct, makeObservable, observable } from 'mobx'
import type * as Y from 'yjs'

import type { BoardObject } from '@/shared/types/boardObject'

import { getObjectsMap, readObject } from '../services/boardDocument'

const byStackingOrder = (a: BoardObject, b: BoardObject) => {
  if (a.z === b.z) {
    return a.id < b.id ? -1 : 1
  }

  return a.z < b.z ? -1 : 1
}

export class BoardObjectsStore {
  readonly objects = observable.map<string, BoardObject>({}, { deep: false })

  constructor() {
    makeObservable(this, {
      orderedIds: computedStruct,
      count: computed,
      replaceAll: action,
      applyChanges: action,
    })
  }

  get orderedIds() {
    return [...this.objects.values()].sort(byStackingOrder).map((object) => object.id)
  }

  get count() {
    return this.objects.size
  }

  get(id: string) {
    return this.objects.get(id)
  }

  all() {
    return [...this.objects.values()]
  }

  replaceAll(objects: BoardObject[]) {
    this.objects.replace(objects.map((object) => [object.id, object] as const))
  }

  applyChanges(upserts: BoardObject[], removedIds: string[]) {
    removedIds.forEach((id) => {
      this.objects.delete(id)
    })

    upserts.forEach((object) => {
      this.objects.set(object.id, object)
    })
  }

  attach(doc: Y.Doc) {
    const source = getObjectsMap(doc)

    const loadAll = () => {
      const objects: BoardObject[] = []

      source.forEach((entry) => {
        objects.push(readObject(entry))
      })

      this.replaceAll(objects)
    }

    const handleEvents = (events: Y.YEvent<Y.AbstractType<unknown>>[]) => {
      const changedIds = new Set<string>()

      events.forEach((event) => {
        const [objectId] = event.path

        if (typeof objectId === 'string') {
          changedIds.add(objectId)

          return
        }

        event.changes.keys.forEach((_change, key) => {
          changedIds.add(key)
        })
      })

      const upserts: BoardObject[] = []
      const removedIds: string[] = []

      changedIds.forEach((id) => {
        const entry = source.get(id)

        if (entry) {
          upserts.push(readObject(entry))
        } else {
          removedIds.push(id)
        }
      })

      this.applyChanges(upserts, removedIds)
    }

    loadAll()
    source.observeDeep(handleEvents)

    return () => {
      source.unobserveDeep(handleEvents)
    }
  }
}
