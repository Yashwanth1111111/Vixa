insert into categories(name)
select * from (values ('Space'),('AI'),('Gadgets'),('Science'),('Computing'),('Security')) as topics(name)
where not exists(select 1 from categories);

insert into articles(title,description,content,thumbnail,author,category_id,published_at)
select headline,summary,body,'/photos/'||photo||'.jpg','VIXA Desk',c.id,now()-position_no*interval '1 minute'
from (values
(1,1,'Space','The race to bring the internet closer to Earth',
'Low-orbit satellites are shrinking the distance a signal has to travel. The harder problem is keeping a moving network connected.',
$$A video call from a ship used to face a delay that even a faster modem could not solve. A geostationary satellite sits nearly 36,000 kilometres above the equator. Sending a question up to that satellite, down to a ground station and back again takes close to half a second just in travel time.

A satellite a few hundred kilometres up changes the calculation. The radio signal has a much shorter journey, but the satellite now moves across the sky in minutes. A flat antenna on the ship has to follow it electronically, then hand the connection to the next satellite without dropping the call.

Some networks also use lasers to pass data between spacecraft. That can keep traffic moving over an ocean where ground stations are scarce. The final signal still has to come down somewhere and join a terrestrial network.

For a person on the ship, a useful test is whether the conversation continues through a handover. A spectacular download speed measured in a quiet minute tells only part of that story.$$),
(2,2,'AI','Why smaller AI models are moving onto your phone',
'A local model trades some flexibility for privacy, speed and the ability to work without a signal.',
$$Try transcribing a voice note on a train as it enters a tunnel. A cloud service waits for the network to come back. A model installed on the phone can keep processing the recording.

That convenience depends on fitting the model into memory alongside the operating system and other apps. One method, quantization, represents weights with fewer bits. The smaller representation reduces the amount of data that has to move through the chip each time the model runs. It can also cost accuracy.

There is a privacy advantage if the audio stays on the phone. That depends on the entire app, including its backup and analytics settings. An on-device label alone does not tell you where a transcript will end up.$$),
(3,3,'Science','What a robot learns when it drops a cup',
'Teaching a machine to pick up a fragile object starts with knowing when its grip is about to slip.',
$$A camera can tell a robot where the cup is. It struggles to tell whether the cup has started sliding between two fingers. By the time the movement shows up clearly in a video frame, the cup may already be falling.

Tactile sensors add another view. Some use a flexible surface and a tiny internal camera to track how the surface deforms. A change in the pattern can indicate a shift in pressure or the beginning of a slip.

A controller can use that signal to tighten its grip just enough to keep the cup steady. Success means repeating the task when the cup is wet, empty, full or made of thin paper. Each variation changes the force the robot needs.$$),
(4,4,'Gadgets','The quiet cost of keeping a phone screen bright',
'A display’s peak brightness is a poor guide to what you will see during a long afternoon outdoors.',
$$A phone can deliver a very bright flash of sunlight in an HDR film without lighting the entire screen at that intensity. A white map open under the midday sun is a different test.

On an OLED panel, individual pixels emit their own light. A bright image covering most of the display can draw substantially more power than a small highlight on a dark background. The battery and screen both warm up.

Manufacturers manage that heat by limiting sustained brightness. When comparing devices for outdoor use, look for sustained full-screen measurements and check how much light the glass reflects. Both affect whether you can make out the next turn.$$),
(5,10,'Computing','Where the heat goes inside a data center',
'Liquid cooling moves heat away from densely packed processors. The last step still happens outside the rack.',
$$A cold plate looks simple from the outside. Inside, narrow channels guide coolant close to a processor. The fluid absorbs heat before carrying it to a heat exchanger.

A separate loop can move that energy out of the building. Depending on the site, a dry cooler releases it into the air or a cooling tower uses evaporation. The choice affects how much water and electricity the facility consumes.

That distinction matters when reading a claim about water savings. A sealed loop inside the rack can coexist with a water-intensive system outside. Ask where the boundary of the measurement sits.$$),
(6,6,'Security','How passkeys know which website you are visiting',
'A sign-in prompt looks simple because the browser handles a crucial identity check behind the scenes.',
$$When you create a passkey, the service receives a public key. Your device or credential manager keeps the corresponding private key. A fingerprint or PIN authorizes its use locally.

During sign-in the service sends a fresh challenge. The browser checks the site identity and the authenticator signs data tied to that challenge and the relying party. A convincing imitation on a different domain cannot simply request the original credential.

Account recovery still deserves attention. Check which devices hold your passkeys and how you can regain access if a phone is lost. The strength of a sign-in method depends in part on the alternatives an account accepts.$$),
(7,7,'Science','Why solar panels lose power on the hottest days',
'Strong sunlight helps a solar cell produce electricity. Higher cell temperature works against it.',
$$A clear summer day can push the surface of a solar module well above the surrounding air temperature. As silicon cells heat up, their voltage falls. Current can rise slightly, but usually too little to compensate.

A module specification includes a temperature coefficient for maximum power. It describes how output changes relative to the reference cell temperature under otherwise comparable conditions.

Installers can leave an air gap under rooftop panels to encourage circulation. That small construction detail helps explain why two arrays facing the same sun can deliver different results.$$),
(8,8,'Space','Why a rocket turns sideways on its way to orbit',
'Getting above the atmosphere is only one part of reaching space. Staying there takes sideways speed.',
$$Watch a launch from a distance and the vehicle soon appears to lean away from the vertical. The curve is deliberate. Climbing straight up gains altitude, but a vehicle without enough horizontal velocity will eventually fall back.

An orbit is a continuous fall in which the surface of Earth curves away beneath the spacecraft. In a low circular orbit the necessary horizontal speed is roughly 7.8 kilometres per second.

The exact turn depends on the vehicle, the target orbit and the loads the rocket can tolerate as it passes through dense air. Guidance software makes adjustments throughout the climb.$$),
(9,9,'Computing','A faster website can start with a smaller image',
'How a browser decides which image to download before a page finishes loading.',
$$A phone and a desktop monitor may show the same photograph at very different sizes. Sending the largest version to both devices uses extra bandwidth and can delay the moment a reader sees the headline image.

A developer can offer multiple widths through srcset and describe the expected layout with sizes. The browser considers the screen density and viewport before choosing a file.

An image below the fold can often wait until a reader scrolls. The main photograph at the top of a story usually benefits from early loading. Measuring the page on a slow connection makes the difference easier to see.$$),
(10,11,'Gadgets','Why noise cancellation works so well on a plane',
'Steady engine noise gives headphones a much easier job than a nearby conversation.',
$$Microphones on a pair of active headphones pick up the pressure changes caused by surrounding sound. The headphones produce a second signal designed to reduce those changes at the ear.

Low frequencies leave more room for timing errors. The long wavelengths of an engine hum make cancellation practical across the small space around the ear. Shorter wavelengths and rapidly changing voices are harder to counter consistently.

A good physical seal helps with the remaining sound. If a pair of headphones suddenly seems less effective, checking the fit can be more useful than changing the software setting.$$),
(11,13,'AI','The blind spot in a virtual training ground',
'Simulated worlds let machines practise at scale, but the details left out can shape what they learn.',
$$A virtual warehouse can reset a fallen box in an instant. A robot trained there can try thousands of approaches without damaging equipment. The catch is that a simulation makes assumptions about every surface and every sensor.

If all the boxes have identical friction, a controller may learn a manoeuvre that works only on that exact material. Researchers can vary mass, lighting, texture and sensor noise across training runs to make the policy less brittle.

Real-world checks remain essential. A small set of carefully observed failures can reveal an assumption the simulator never varied.$$),
(12,5,'Space','What a map of Earth at night leaves out',
'City lights can reveal infrastructure, but darkness is an ambiguous signal.',
$$A satellite looking down at night sees the light that escapes upward. Street lamps, fishing boats and industrial sites can all contribute to the image. A bright pixel does not translate neatly into a population count.

Clouds, snow and the angle of observation can change a measurement. A switch to better shielded lamps can also reduce the light escaping into space even when a road remains just as well lit.

Analysts compare repeated observations and combine them with ground records. A sudden dark patch can be a useful lead during a power outage, but the image alone cannot identify the cause.$$),
(13,14,'Security','The overlooked permissions in a shared document',
'A link sent to one colleague may give a much wider group access to a file.',
$$Sharing a file often involves two different decisions. The first determines who can open the link. The second specifies whether those people can read, comment or edit.

A document restricted to named accounts can still be available through an inherited folder permission. Moving the file into a team drive may change its audience without changing the URL.

Before sharing sensitive work, inspect the full access list and test with an account outside the intended group. Review access again when the project ends.$$)
) as seed(position_no,photo,topic,headline,summary,body)
join categories c on c.name=seed.topic
where not exists(select 1 from articles)
order by position_no;
