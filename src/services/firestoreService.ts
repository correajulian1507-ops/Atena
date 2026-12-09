import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { INITIAL_ACTIVITIES, INITIAL_MEDIA } from '../data/senaCurriculum';
import {
  AcademicActivity,
  ApprenticeProfile,
  MultimediaResource,
  ReviewStatus,
} from '../types/academic';

function timestampToIsoDate(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString().split('T')[0];
  }
  if (typeof val === 'string') return val.split('T')[0];
  return new Date().toISOString().split('T')[0];
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const clean: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(obj)) {
    if (val !== undefined) {
      clean[key] = val;
    }
  }
  return clean;
}

export async function fetchApprenticeProfile(
  uid: string
): Promise<ApprenticeProfile | null> {
  const path = `apprentices/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'apprentices', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      uid: d.uid,
      displayName: d.displayName,
      fichaNumber: d.fichaNumber,
      gaesGroup: d.gaesGroup,
      trimester: d.trimester,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function saveApprenticeProfile(
  uid: string,
  email: string,
  profile: Omit<ApprenticeProfile, 'uid'>
): Promise<void> {
  const profileRef = doc(db, 'apprentices', uid);
  const privateRef = doc(db, 'apprentices', uid, 'private', 'info');
  try {
    const existingSnap = await getDoc(profileRef);
    const batch = writeBatch(db);
    if (existingSnap.exists()) {
      batch.update(profileRef, {
        displayName: profile.displayName,
        fichaNumber: profile.fichaNumber,
        gaesGroup: profile.gaesGroup,
        trimester: profile.trimester,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(profileRef, {
        uid,
        displayName: profile.displayName,
        fichaNumber: profile.fichaNumber,
        gaesGroup: profile.gaesGroup,
        trimester: profile.trimester,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(privateRef, {
        email,
        createdAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `apprentices/${uid}`);
  }
}

export async function seedApprenticeStarterData(
  uid: string,
  ownerName: string
): Promise<void> {
  try {
    const batch = writeBatch(db);
    const idMap: Record<string, string> = {};

    INITIAL_ACTIVITIES.forEach((act, idx) => {
      const newActId = `${uid.slice(0, 12)}_act_${Date.now()}_${idx}`;
      idMap[act.id] = newActId;
      const actRef = doc(db, 'activities', newActId);
      batch.set(actRef, {
        ownerId: uid,
        ownerName,
        competencyCode: act.competencyCode,
        title: act.title,
        deliverableType: act.deliverableType,
        platform: act.platform,
        dueDate: act.dueDate,
        dueTime: act.dueTime,
        estimatedHours: act.estimatedHours,
        status: act.status,
        priority: act.priority,
        trimester: act.trimester,
        checklist: act.checklist,
        notes: act.notes,
        reminders: act.reminders.map((r) => ({ ...r, activityId: newActId })),
        reviewStatus: 'sin_revisar',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    INITIAL_MEDIA.forEach((med, idx) => {
      const newMedId = `${uid.slice(0, 12)}_med_${Date.now()}_${idx}`;
      const medRef = doc(db, 'mediaResources', newMedId);
      const mappedActivityId = med.activityId ? idMap[med.activityId] : undefined;
      batch.set(
        medRef,
        stripUndefined({
          ownerId: uid,
          activityId: mappedActivityId,
          competencyCode: med.competencyCode,
          title: med.title,
          description: med.description,
          kind: med.kind,
          durationLabel: med.durationLabel,
          imageUrl: med.imageUrl,
          externalUrl: med.externalUrl,
          slides: med.slides,
          audioTranscript: med.audioTranscript,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    });

    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'activities');
  }
}

export function subscribeApprenticeData(
  uid: string,
  onActivities: (items: AcademicActivity[]) => void,
  onMedia: (items: MultimediaResource[]) => void
): () => void {
  const actQuery = query(
    collection(db, 'activities'),
    where('ownerId', '==', uid),
    limit(50)
  );
  const medQuery = query(
    collection(db, 'mediaResources'),
    where('ownerId', '==', uid),
    limit(50)
  );

  const unsubAct = onSnapshot(
    actQuery,
    (snap) => {
      const list: AcademicActivity[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ownerId: data.ownerId,
          ownerName: data.ownerName,
          competencyCode: data.competencyCode,
          title: data.title,
          deliverableType: data.deliverableType,
          platform: data.platform,
          dueDate: data.dueDate,
          dueTime: data.dueTime,
          estimatedHours: data.estimatedHours,
          status: data.status,
          priority: data.priority,
          trimester: data.trimester,
          checklist: Array.isArray(data.checklist) ? data.checklist : [],
          notes: Array.isArray(data.notes) ? data.notes : [],
          reminders: Array.isArray(data.reminders) ? data.reminders : [],
          reviewStatus: data.reviewStatus || 'sin_revisar',
          reviewFeedback: data.reviewFeedback,
          reviewedAt: data.reviewedAt,
        };
      });
      onActivities(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'activities');
    }
  );

  const unsubMed = onSnapshot(
    medQuery,
    (snap) => {
      const list: MultimediaResource[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ownerId: data.ownerId,
          activityId: data.activityId,
          competencyCode: data.competencyCode,
          title: data.title,
          description: data.description,
          kind: data.kind,
          durationLabel: data.durationLabel,
          imageUrl: data.imageUrl,
          externalUrl: data.externalUrl,
          localFileName: data.localFileName,
          localFileType: data.localFileType,
          slides: data.slides,
          audioTranscript: data.audioTranscript,
          createdAt: timestampToIsoDate(data.createdAt),
        };
      });
      onMedia(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'mediaResources');
    }
  );

  return () => {
    unsubAct();
    unsubMed();
  };
}

export function subscribeAdminOverview(
  onApprentices: (items: ApprenticeProfile[]) => void,
  onActivities: (items: AcademicActivity[]) => void,
  onMedia: (items: MultimediaResource[]) => void
): () => void {
  const appQuery = query(collection(db, 'apprentices'), limit(100));
  const actQuery = query(collection(db, 'activities'), limit(100));
  const medQuery = query(collection(db, 'mediaResources'), limit(100));

  const unsubApp = onSnapshot(
    appQuery,
    (snap) => {
      onApprentices(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            uid: data.uid,
            displayName: data.displayName,
            fichaNumber: data.fichaNumber,
            gaesGroup: data.gaesGroup,
            trimester: data.trimester,
          };
        })
      );
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'apprentices');
    }
  );

  const unsubAct = onSnapshot(
    actQuery,
    (snap) => {
      onActivities(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: data.ownerId,
            ownerName: data.ownerName,
            competencyCode: data.competencyCode,
            title: data.title,
            deliverableType: data.deliverableType,
            platform: data.platform,
            dueDate: data.dueDate,
            dueTime: data.dueTime,
            estimatedHours: data.estimatedHours,
            status: data.status,
            priority: data.priority,
            trimester: data.trimester,
            checklist: Array.isArray(data.checklist) ? data.checklist : [],
            notes: Array.isArray(data.notes) ? data.notes : [],
            reminders: Array.isArray(data.reminders) ? data.reminders : [],
            reviewStatus: data.reviewStatus || 'sin_revisar',
            reviewFeedback: data.reviewFeedback,
            reviewedAt: data.reviewedAt,
          };
        })
      );
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'activities');
    }
  );

  const unsubMed = onSnapshot(
    medQuery,
    (snap) => {
      onMedia(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: data.ownerId,
            activityId: data.activityId,
            competencyCode: data.competencyCode,
            title: data.title,
            description: data.description,
            kind: data.kind,
            durationLabel: data.durationLabel,
            imageUrl: data.imageUrl,
            externalUrl: data.externalUrl,
            localFileName: data.localFileName,
            localFileType: data.localFileType,
            slides: data.slides,
            audioTranscript: data.audioTranscript,
            createdAt: timestampToIsoDate(data.createdAt),
          };
        })
      );
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'mediaResources');
    }
  );

  return () => {
    unsubApp();
    unsubAct();
    unsubMed();
  };
}

export async function createActivityDoc(
  uid: string,
  ownerName: string,
  activity: Omit<AcademicActivity, 'id' | 'ownerId' | 'ownerName' | 'reviewStatus'>
): Promise<string> {
  const newId = `act_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `activities/${newId}`;
  try {
    await setDoc(doc(db, 'activities', newId), {
      ownerId: uid,
      ownerName,
      competencyCode: activity.competencyCode,
      title: activity.title,
      deliverableType: activity.deliverableType,
      platform: activity.platform,
      dueDate: activity.dueDate,
      dueTime: activity.dueTime,
      estimatedHours: activity.estimatedHours,
      status: activity.status,
      priority: activity.priority,
      trimester: activity.trimester,
      checklist: activity.checklist.slice(0, 20),
      notes: activity.notes.slice(0, 20),
      reminders: activity.reminders.slice(0, 15).map((r) => ({ ...r, activityId: newId })),
      reviewStatus: 'sin_revisar',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return newId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateActivityDoc(
  activityId: string,
  updates: Partial<
    Pick<
      AcademicActivity,
      | 'ownerName'
      | 'competencyCode'
      | 'title'
      | 'deliverableType'
      | 'platform'
      | 'dueDate'
      | 'dueTime'
      | 'estimatedHours'
      | 'status'
      | 'priority'
      | 'trimester'
      | 'checklist'
      | 'notes'
      | 'reminders'
    >
  >
): Promise<void> {
  const path = `activities/${activityId}`;
  try {
    await updateDoc(
      doc(db, 'activities', activityId),
      stripUndefined({
        ...updates,
        checklist: updates.checklist?.slice(0, 20),
        notes: updates.notes?.slice(0, 20),
        reminders: updates.reminders?.slice(0, 15),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function reviewActivityDoc(
  activityId: string,
  reviewStatus: ReviewStatus,
  reviewFeedback: string
): Promise<void> {
  const path = `activities/${activityId}`;
  try {
    await updateDoc(doc(db, 'activities', activityId), {
      reviewStatus,
      reviewFeedback: reviewFeedback.slice(0, 1000),
      reviewedAt: new Date().toISOString().split('T')[0],
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteActivityDoc(activityId: string): Promise<void> {
  const path = `activities/${activityId}`;
  try {
    await deleteDoc(doc(db, 'activities', activityId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function createMediaResourceDoc(
  uid: string,
  resource: Omit<MultimediaResource, 'id' | 'ownerId' | 'createdAt'>
): Promise<string> {
  const newId = `med_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `mediaResources/${newId}`;
  try {
    const safeExternalUrl =
      resource.externalUrl && !resource.externalUrl.startsWith('blob:')
        ? resource.externalUrl
        : undefined;
    await setDoc(
      doc(db, 'mediaResources', newId),
      stripUndefined({
        ownerId: uid,
        activityId: resource.activityId,
        competencyCode: resource.competencyCode,
        title: resource.title,
        description: resource.description,
        kind: resource.kind,
        durationLabel: resource.durationLabel,
        imageUrl: resource.imageUrl,
        externalUrl: safeExternalUrl,
        localFileName: resource.localFileName,
        localFileType: resource.localFileType,
        slides: resource.slides?.slice(0, 12),
        audioTranscript: resource.audioTranscript?.slice(0, 2500),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
    return newId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}
