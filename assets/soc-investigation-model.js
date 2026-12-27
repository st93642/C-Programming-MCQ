(function (root) {
  'use strict';
  // Fictional, normalized records. All timestamps are UTC on the same day.
  var stages = [
    {
      title: 'Review the authentication alert',
      events: [
        'E01 2026-04-14T09:00:00Z identity account=acct-17 source=192.0.2.44 result=failure',
        'E02 2026-04-14T09:00:15Z identity account=acct-17 source=192.0.2.44 result=failure',
        'E03 2026-04-14T09:00:30Z identity account=acct-17 source=192.0.2.44 result=failure',
        'E04 2026-04-14T09:00:45Z identity account=acct-17 source=192.0.2.44 result=failure'
      ],
      questions: [
        {
          prompt: 'What do these records establish?',
          options: ['The account was compromised.', 'Four failed sign-ins for one account from the same source.', 'Four different users were targeted.'],
          correct: 1,
          feedback: ['Failures alone do not establish compromise.', 'The account, source and failure count are visible in E01 to E04.', 'All four records name acct-17.']
        },
        {
          prompt: 'What is the most useful next step?',
          options: ['Check nearby sign-in outcomes and the account baseline.', 'Declare a confirmed incident immediately.', 'Delete the records after counting them.'],
          correct: 0,
          feedback: ['Look for nearby successes and normal activity while preserving the records.', 'The cause is still unclear. Gather context and follow the triage policy.', 'Retain the original records for review.']
        }
      ]
    },
    {
      title: 'Correlate the successful session',
      events: [
        'E05 2026-04-14T09:01:05Z identity account=acct-17 source=192.0.2.44 result=success session=S-41 method=existing_session'
      ],
      questions: [
        {
          prompt: 'What does the success record add?',
          options: ['It proves a password was guessed.', 'It identifies the person using the account.', 'A successful session followed failures for the same account and source.'],
          correct: 2,
          feedback: ['The record says existing_session and does not show a password check.', 'A source address and account do not identify the human user.', 'E05 links the account and source in time. The actor remains unverified.']
        },
        {
          prompt: 'Which evidence would help assess whether the session was authorized?',
          options: ['The source IP alone.', 'Session activity and confirmation through a trusted user contact channel.', 'An assumption that every success is legitimate.'],
          correct: 1,
          feedback: ['Shared networks and proxies can make an IP ambiguous.', 'Correlate session activity and verify the user through an approved channel.', 'A successful sign-in can still be unauthorized.']
        }
      ]
    },
    {
      title: 'Assess impact and escalate',
      events: [
        'E06 2026-04-14T09:01:20Z document_audit account=acct-17 session=S-41 action=read resource=report-7',
        'E07 2026-04-14T09:01:30Z document_audit account=acct-17 session=S-41 action=read resource=report-8',
        'E08 2026-04-14T09:04:00Z service_desk account=acct-17 contact=verified_callback statement=denies_sign_in'
      ],
      questions: [
        {
          prompt: 'Which conclusion is best supported now?',
          options: ['The session read two reports and the user denies signing in. Unauthorized access is suspected.', 'The reports were definitely stolen and published.', 'The source address proves who operated the session.'],
          correct: 0,
          feedback: ['E06 and E07 link reads to S-41, and E08 records the user report. The actor and data destination remain unknown.', 'Read events do not establish onward transfer or publication.', 'The source address does not establish a person’s identity.']
        },
        {
          prompt: 'Under this exercise’s response policy, what should happen next?',
          options: ['Publish the account details to warn everyone.', 'Close the alert because the sign-in succeeded.', 'Escalate to the incident lead, preserve evidence and request authorized session containment.'],
          correct: 2,
          feedback: ['Share evidence only with authorized responders.', 'The verified denial and session activity warrant escalation.', 'Record the timeline, scope affected resources and request session revocation through the authorized response process.']
        }
      ]
    }
  ];
  function assess(stageIndex, choices) {
    if (!Number.isInteger(stageIndex) || !stages[stageIndex] || !Array.isArray(choices)) return null;
    var questions = stages[stageIndex].questions;
    if (choices.length !== questions.length || questions.some(function (question, index) {
      var choice = choices[index];
      return !Number.isInteger(choice) || choice < 0 || choice >= question.options.length;
    })) return null;
    var results = choices.map(function (choice, index) {
      var question = questions[index];
      return { correct: choice === question.correct, feedback: question.feedback[choice] };
    });
    return { complete: results.every(function (result) { return result.correct; }), results: results };
  }
  root.socInvestigation = { stages: stages, assess: assess };
})(globalThis);
