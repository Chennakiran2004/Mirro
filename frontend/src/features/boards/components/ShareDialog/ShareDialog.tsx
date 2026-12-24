import { observer } from 'mobx-react-lite'
import { useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'

import { Avatar, Button, Dialog, Spinner, TextField } from '@/shared/components'
import { assignableRoles, roleLabels } from '@/shared/types/boardRole'
import type { BoardRole } from '@/shared/types/boardRole'

import type { AccessRequest, BoardMember, PendingInvite } from '../../services/boardsService'
import { ShareStore, shareActions } from '../../store/ShareStore'

import {
  Choice,
  ChoiceText,
  Count,
  ErrorText,
  Grow,
  Hint,
  InviteForm,
  LinkField,
  LinkRow,
  List,
  NoticeBox,
  PendingTag,
  Primary,
  RequestActions,
  RequestCard,
  RequestHead,
  RequestList,
  RoleSelect,
  Row,
  RowText,
  Secondary,
  Section,
  SectionTitle,
  TextButton,
} from './ShareDialog.styles'

type ShareDialogProps = {
  boardId: string
  subscribeToChanges?: (onChange: () => void) => () => void
  onClose: () => void
}

const buildLinkUrl = (boardId: string, token: string) =>
  `${window.location.origin}/board/${boardId}?share=${token}`

export const ShareDialog = observer((props: ShareDialogProps) => {
  const { boardId, subscribeToChanges, onClose } = props

  const [store] = useState(() => new ShareStore(boardId))
  const [email, setEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<BoardRole>('EDITOR')
  const [isCopied, setIsCopied] = useState(false)
  const [copiedInvite, setCopiedInvite] = useState<string | null>(null)

  useEffect(() => {
    void store.load()
  }, [store])

  useEffect(() => subscribeToChanges?.(() => void store.load()), [store, subscribeToChanges])

  const { viewLink } = store
  const isLinkChanging = store.isPending(shareActions.link)

  const handleEmailChange = (event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value)
  }

  const handleInvite = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const added = await store.addMember(email.trim(), inviteRole)

    if (added) {
      setEmail('')
    }
  }

  const handleCopy = async () => {
    if (!viewLink) {
      return
    }

    await navigator.clipboard.writeText(buildLinkUrl(boardId, viewLink.token))

    setIsCopied(true)
  }

  const handleCopyInvite = async (invite: PendingInvite) => {
    await navigator.clipboard.writeText(invite.link)

    setCopiedInvite(invite.email)
  }

  const renderInviteLink = (invite: PendingInvite) => (
    <LinkRow>
      <LinkField aria-label="Invite link" readOnly value={invite.link} />
      <Button variant="outline" onClick={() => void handleCopyInvite(invite)}>
        {copiedInvite === invite.email ? 'Copied' : 'Copy link'}
      </Button>
    </LinkRow>
  )

  const renderInviteNotice = () => {
    const notice = store.inviteNotice

    if (!notice) {
      return null
    }

    if (notice.kind === 'added') {
      return (
        <NoticeBox role="status">
          <Primary>{notice.name} now has access.</Primary>
          <Hint>
            {notice.emailSent
              ? 'An email with the board link is on its way.'
              : 'No email was sent, so tell them yourself.'}
          </Hint>
        </NoticeBox>
      )
    }

    const { invite } = notice

    if (invite.emailSent) {
      return (
        <NoticeBox role="status">
          <Primary>Invite emailed to {invite.email}.</Primary>
          <Hint>They get access when they open the link and sign up with this email.</Hint>
        </NoticeBox>
      )
    }

    return (
      <NoticeBox role="status">
        <Primary>The invite for {invite.email} is saved, but the email was not sent.</Primary>
        <Hint>
          {invite.emailProblem === 'not_configured'
            ? 'Email is not set up on this server. Send them this link yourself:'
            : 'The mail service refused it. Send them this link yourself:'}
        </Hint>
        {renderInviteLink(invite)}
      </NoticeBox>
    )
  }

  const renderRoleOptions = () =>
    assignableRoles.map((role) => (
      <option key={role} value={role}>
        {roleLabels[role]}
      </option>
    ))

  const renderInvite = () => (
    <Section>
      <SectionTitle>Invite people</SectionTitle>
      <InviteForm onSubmit={handleInvite}>
        <Grow>
          <TextField
            label="Email"
            type="email"
            value={email}
            onChange={handleEmailChange}
            placeholder="teammate@example.com"
            required
          />
        </Grow>
        <RoleSelect
          aria-label="Role for the invited person"
          value={inviteRole}
          onChange={(event) => setInviteRole(event.target.value as BoardRole)}
        >
          {renderRoleOptions()}
        </RoleSelect>
        <Button type="submit" isLoading={store.isPending(shareActions.invite)}>
          Invite
        </Button>
      </InviteForm>
      <Hint>
        Only people you invite or approve can edit. Someone without a Mirro account gets an email
        with a link to sign up.
      </Hint>
      {renderInviteNotice()}
    </Section>
  )

  const renderRequest = (request: AccessRequest) => {
    const userId = request.user.id
    const isAllowingEdit = store.isPending(shareActions.approve(userId, 'EDITOR'))
    const isAllowingView = store.isPending(shareActions.approve(userId, 'VIEWER'))
    const isDeclining = store.isPending(shareActions.decline(userId))
    const isBusy = isAllowingEdit || isAllowingView || isDeclining

    return (
      <RequestCard key={request.user.id}>
        <RequestHead>
          <Avatar name={request.user.name} color={request.user.cursorColor} />
          <RowText>
            <Primary>{request.user.name}</Primary>
            <Secondary>{request.user.email}</Secondary>
          </RowText>
        </RequestHead>
        {request.message ? <Hint>{request.message}</Hint> : null}
        <RequestActions>
          <Button
            isLoading={isAllowingEdit}
            disabled={isBusy}
            onClick={() => void store.approveRequest(userId, 'EDITOR')}
          >
            Allow editing
          </Button>
          <Button
            variant="outline"
            isLoading={isAllowingView}
            disabled={isBusy}
            onClick={() => void store.approveRequest(userId, 'VIEWER')}
          >
            Allow viewing
          </Button>
          <TextButton
            type="button"
            disabled={isBusy}
            onClick={() => void store.declineRequest(userId)}
          >
            {isDeclining ? 'Declining…' : 'Decline'}
          </TextButton>
        </RequestActions>
      </RequestCard>
    )
  }

  const renderRequests = () => {
    if (store.requests.length === 0) {
      return null
    }

    return (
      <Section>
        <SectionTitle>
          Access requests
          <Count>{store.requests.length}</Count>
        </SectionTitle>
        <RequestList>{store.requests.map(renderRequest)}</RequestList>
      </Section>
    )
  }

  const renderMemberControls = (member: BoardMember) => {
    if (member.role === 'OWNER') {
      return <Secondary>{roleLabels.OWNER}</Secondary>
    }

    const isChanging = store.isPending(shareActions.remove(member.id))

    return (
      <>
        <RoleSelect
          aria-label={`Role for ${member.name}`}
          value={member.role}
          disabled={isChanging}
          onChange={(event) => void store.updateMember(member.id, event.target.value as BoardRole)}
        >
          {renderRoleOptions()}
        </RoleSelect>
        <TextButton
          type="button"
          disabled={isChanging}
          onClick={() => void store.removeMember(member.id)}
        >
          {isChanging ? 'Saving…' : 'Remove'}
        </TextButton>
      </>
    )
  }

  const renderMember = (member: BoardMember) => (
    <Row key={member.id}>
      <Avatar name={member.name} color={member.cursorColor} />
      <RowText>
        <Primary>{member.name}</Primary>
        <Secondary>{member.email}</Secondary>
      </RowText>
      {renderMemberControls(member)}
    </Row>
  )

  const renderPending = (invite: PendingInvite) => {
    const isCancelling = store.isPending(shareActions.cancel(invite.email))

    return (
      <Row key={invite.email}>
        <Avatar name={invite.email} color="#E9E9E9" />
        <RowText>
          <Primary>{invite.email}</Primary>
          <Secondary>
            Invited as {roleLabels[invite.role].toLowerCase()}, waiting for sign-up
          </Secondary>
        </RowText>
        <PendingTag>Pending</PendingTag>
        <TextButton type="button" onClick={() => void handleCopyInvite(invite)}>
          {copiedInvite === invite.email ? 'Copied' : 'Copy link'}
        </TextButton>
        <TextButton
          type="button"
          disabled={isCancelling}
          onClick={() => void store.cancelInvite(invite.email)}
        >
          {isCancelling ? 'Cancelling…' : 'Cancel invite'}
        </TextButton>
      </Row>
    )
  }

  const renderMembers = () => (
    <Section>
      <SectionTitle>People with access</SectionTitle>
      <List>
        {store.members.map(renderMember)}
        {store.invites.map(renderPending)}
      </List>
    </Section>
  )

  const renderLinkRow = () => {
    if (!viewLink) {
      return null
    }

    return (
      <LinkRow>
        <LinkField aria-label="Board link" readOnly value={buildLinkUrl(boardId, viewLink.token)} />
        <Button variant="outline" onClick={() => void handleCopy()}>
          {isCopied ? 'Copied' : 'Copy link'}
        </Button>
      </LinkRow>
    )
  }

  const renderLink = () => (
    <Section>
      <SectionTitle>The link</SectionTitle>
      <Choice $active={!viewLink}>
        <input
          type="radio"
          name="link-access"
          checked={!viewLink}
          disabled={isLinkChanging}
          onChange={() => void store.closeLink()}
        />
        <ChoiceText>
          <Primary>Only people I invite</Primary>
          <Hint>Anyone else is blocked and can ask for access.</Hint>
        </ChoiceText>
      </Choice>
      <Choice $active={Boolean(viewLink)}>
        <input
          type="radio"
          name="link-access"
          checked={Boolean(viewLink)}
          disabled={isLinkChanging}
          onChange={() => void store.openLink()}
        />
        <ChoiceText>
          <Primary>Anyone with the link can view</Primary>
          <Hint>No sign-in needed to look. Editing still needs an invite.</Hint>
        </ChoiceText>
        {isLinkChanging ? <Spinner /> : null}
      </Choice>
      {renderLinkRow()}
    </Section>
  )

  const renderError = () => {
    if (!store.error) {
      return null
    }

    return <ErrorText role="alert">{store.error}</ErrorText>
  }

  return (
    <Dialog title="Share board" onClose={onClose}>
      {renderError()}
      {renderInvite()}
      {renderRequests()}
      {renderMembers()}
      {renderLink()}
    </Dialog>
  )
})
